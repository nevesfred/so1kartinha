import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, FileText } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewForm } from "@/components/admin/review-form";

const STATUS_VARIANT = {
  pending: { variant: "secondary" as const },
  approved: { variant: "default" as const },
  rejected: { variant: "destructive" as const },
};

type Params = Promise<{ id: string }>;

export default async function VerificationReviewPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: verification } = await supabase
    .from("verifications")
    .select(
      "id, user_id, document_type, document_path, status, submitted_at, reviewed_at, reviewer_notes",
    )
    .eq("id", id)
    .maybeSingle();

  if (!verification) notFound();

  const [{ data: profile }, signedUrlRes, userByIdRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, avatar_url, is_verified")
      .eq("id", verification.user_id)
      .maybeSingle(),
    admin.storage
      .from("verification-documents")
      .createSignedUrl(verification.document_path, 600),
    admin.auth.admin.getUserById(verification.user_id),
  ]);

  const signedUrl = signedUrlRes.data?.signedUrl ?? null;
  const email = userByIdRes.data?.user?.email ?? "—";
  const isPdf = verification.document_path.toLowerCase().endsWith(".pdf");
  const initials = (profile?.display_name ?? "?").slice(0, 2).toUpperCase();
  const statusInfo = STATUS_VARIANT[verification.status];
  const t = await getTranslations("AdminVerifications");
  const docTypeKey = `docTypes.${verification.document_type}` as const;
  const docLabel = ["national_id", "passport", "drivers_license", "other"].includes(
    verification.document_type,
  )
    ? t(docTypeKey)
    : verification.document_type;

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/admin/verifications"
        className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm transition-colors"
      >
        <ArrowRight className="h-3.5 w-3.5 rotate-180" />
        {t("backToQueue")}
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="h-14 w-14">
            {profile?.avatar_url && (
              <AvatarImage src={profile.avatar_url} alt={profile.display_name ?? ""} />
            )}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {profile?.display_name ?? t("noName")}
            </h1>
            <p className="text-muted-foreground text-sm">{email}</p>
          </div>
        </div>
        <Badge variant={statusInfo.variant} className="self-start sm:self-auto">
          {t(`status.${verification.status}`)}
        </Badge>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">{t("documentSubmitted")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-sm">
            {t("submittedOn", {
              doc: docLabel,
              date: formatDate(verification.submitted_at),
            })}
          </p>
          {signedUrl ? (
            isPdf ? (
              <div className="bg-muted flex items-center justify-between gap-3 rounded-xl border p-4">
                <div className="flex items-center gap-3">
                  <FileText className="text-primary h-6 w-6" />
                  <span className="text-sm font-medium">{t("pdfDocument")}</span>
                </div>
                <Link
                  href={signedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary text-sm font-medium hover:underline"
                >
                  {t("open")}
                </Link>
              </div>
            ) : (
              <div className="bg-muted relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                <Image
                  src={signedUrl}
                  alt={t("documentAlt")}
                  fill
                  unoptimized
                  sizes="(min-width: 640px) 768px, 100vw"
                  className="object-contain"
                />
              </div>
            )
          ) : (
            <p className="text-destructive text-sm">{t("signedUrlError")}</p>
          )}
        </CardContent>
      </Card>

      {verification.status === "pending" ? (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">{t("decision")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewForm verificationId={verification.id} />
          </CardContent>
        </Card>
      ) : (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
              {t("reviewedOn", {
                date: formatDate(verification.reviewed_at ?? ""),
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {verification.reviewer_notes ? (
              <p className="bg-muted/50 rounded-md p-3 text-sm">
                <span className="font-semibold">{t("notesLabel")} </span>
                {verification.reviewer_notes}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">{t("noNotes")}</p>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
}
