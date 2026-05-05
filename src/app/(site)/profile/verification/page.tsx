import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, ShieldCheck, XCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VerificationForm } from "@/components/profile/verification-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Verification");
  return {
    title: t("meta_title"),
  };
}

type SearchParams = Promise<{ submitted?: string }>;

export default async function VerificationPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("Verification");
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();

  const docLabels: Record<string, string> = {
    national_id: t("doc_national_id"),
    passport: t("doc_passport"),
    drivers_license: t("doc_drivers_license"),
    other: t("doc_other"),
  };

  const { data: latest } = await supabase
    .from("verifications")
    .select("id, document_type, status, submitted_at, reviewed_at, reviewer_notes")
    .eq("user_id", user.id)
    .order("submitted_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const showForm = !latest || latest.status === "rejected";

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/profile"
        className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm transition-colors"
      >
        <ArrowRight className="h-3.5 w-3.5 rotate-180" />
        {t("back_to_profile")}
      </Link>

      <div className="flex flex-col gap-2">
        <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          <ShieldCheck className="text-primary h-7 w-7 sm:h-8 sm:w-8" />
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-base">{t("subtitle")}</p>
      </div>

      {params.submitted === "1" && latest?.status === "pending" && (
        <div className="bg-primary/10 text-primary ring-primary/20 rounded-xl p-4 text-sm ring-1">
          {t("submitted_banner")}
        </div>
      )}

      {latest && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {latest.status === "approved" && (
                <>
                  <BadgeCheck className="text-primary h-5 w-5" />
                  {t("status_approved")}
                </>
              )}
              {latest.status === "pending" && (
                <>
                  <Clock className="text-muted-foreground h-5 w-5" />
                  {t("status_pending")}
                </>
              )}
              {latest.status === "rejected" && (
                <>
                  <XCircle className="text-destructive h-5 w-5" />
                  {t("status_rejected")}
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              {docLabels[latest.document_type] ?? latest.document_type} ·{" "}
              {t("submitted_on", { date: formatDate(latest.submitted_at) })}
              {latest.reviewed_at &&
                ` · ${t("reviewed_on", { date: formatDate(latest.reviewed_at) })}`}
            </p>
            {latest.status === "rejected" && latest.reviewer_notes && (
              <p className="bg-destructive/5 text-foreground/90 rounded-md p-3">
                <span className="font-semibold">{t("reason_label")}</span>
                {latest.reviewer_notes}
              </p>
            )}
            {latest.status === "pending" && (
              <p className="text-muted-foreground">{t("pending_message")}</p>
            )}
            {latest.status === "approved" && (
              <p className="text-muted-foreground">
                {t("approved_message_prefix")}{" "}
                <span className="text-foreground font-semibold">
                  {t("approved_badge_word")}
                </span>
                {t("approved_message_suffix")}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">
              {latest ? t("submit_new") : t("submit_document")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <VerificationForm />
          </CardContent>
        </Card>
      )}
    </section>
  );
}
