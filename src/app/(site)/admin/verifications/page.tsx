import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("AdminVerifications");
  return { title: t("metaTitle") };
}

const STATUS_VARIANT = {
  pending: { variant: "secondary" as const },
  approved: { variant: "default" as const },
  rejected: { variant: "destructive" as const },
};

export default async function VerificationsQueuePage() {
  const supabase = await createClient();
  const t = await getTranslations("AdminVerifications");

  const { data: verifications } = await supabase
    .from("verifications")
    .select(
      "id, user_id, document_type, status, submitted_at, reviewed_at",
    )
    .order("submitted_at", { ascending: false })
    .limit(200);

  const userIds = [
    ...new Set((verifications ?? []).map((v) => v.user_id)),
  ];
  const profileMap = new Map<
    string,
    { display_name: string | null; avatar_url: string | null }
  >();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .in("id", userIds);
    for (const p of profiles ?? []) {
      profileMap.set(p.id, {
        display_name: p.display_name,
        avatar_url: p.avatar_url,
      });
    }
  }

  const pending = (verifications ?? []).filter((v) => v.status === "pending");
  const reviewed = (verifications ?? []).filter((v) => v.status !== "pending");

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight uppercase">
          <Clock className="text-primary h-4 w-4" />
          {t("pendingCount", { count: pending.length })}
        </h2>
        {pending.length === 0 ? (
          <Card className="shadow-xs">
            <p className="text-muted-foreground p-6 text-sm">
              {t("emptyPending")}
            </p>
          </Card>
        ) : (
          <ul className="space-y-2">
            {pending.map((v) => (
              <VerificationRow
                key={v.id}
                id={v.id}
                userId={v.user_id}
                documentType={v.document_type}
                status={v.status}
                submittedAt={v.submitted_at}
                profile={profileMap.get(v.user_id)}
              />
            ))}
          </ul>
        )}
      </div>

      {reviewed.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-muted-foreground text-sm font-semibold tracking-tight uppercase">
            {t("history")}
          </h2>
          <ul className="space-y-2">
            {reviewed.map((v) => (
              <VerificationRow
                key={v.id}
                id={v.id}
                userId={v.user_id}
                documentType={v.document_type}
                status={v.status}
                submittedAt={v.submitted_at}
                profile={profileMap.get(v.user_id)}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

type RowProps = {
  id: string;
  userId: string;
  documentType: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  profile: { display_name: string | null; avatar_url: string | null } | undefined;
};

async function VerificationRow({
  id,
  documentType,
  status,
  submittedAt,
  profile,
}: RowProps) {
  const t = await getTranslations("AdminVerifications");
  const initials = (profile?.display_name ?? "?").slice(0, 2).toUpperCase();
  const statusInfo = STATUS_VARIANT[status];
  const docKey = `docTypes.${documentType}` as const;
  const docLabel = ["national_id", "passport", "drivers_license", "other"].includes(
    documentType,
  )
    ? t(docKey)
    : documentType;
  return (
    <li>
      <Link
        href={`/admin/verifications/${id}`}
        className="hover:bg-muted/50 flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors sm:p-4"
      >
        <Avatar className="h-10 w-10">
          {profile?.avatar_url && (
            <AvatarImage src={profile.avatar_url} alt={profile.display_name ?? ""} />
          )}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">
            {profile?.display_name ?? t("noName")}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {t("submittedLine", { doc: docLabel, date: formatDate(submittedAt) })}
          </p>
        </div>
        <Badge variant={statusInfo.variant} className="hidden sm:inline-flex">
          {t(`status.${status}`)}
        </Badge>
        <ArrowRight className="text-muted-foreground h-4 w-4 shrink-0" />
      </Link>
    </li>
  );
}
