import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("Admin");
  return { title: t("metaTitle") };
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [
    { count: pendingVerifications },
    { count: totalListings },
    { count: activeListings },
    { count: totalUsers },
  ] = await Promise.all([
    supabase
      .from("verifications")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("listings").select("*", { count: "exact", head: true }),
    supabase
      .from("listings")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  const t = await getTranslations("Admin");

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("dashboard.title")}
        </h1>
        <p className="text-muted-foreground">{t("dashboard.subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label={t("stats.pendingVerifications")}
          value={pendingVerifications ?? 0}
        />
        <StatCard
          label={t("stats.activeListings")}
          value={activeListings ?? 0}
        />
        <StatCard
          label={t("stats.totalListings")}
          value={totalListings ?? 0}
        />
        <StatCard label={t("stats.users")} value={totalUsers ?? 0} />
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="text-primary h-5 w-5" />
            {t("queue.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4 text-sm">
            {pendingVerifications && pendingVerifications > 0
              ? pendingVerifications === 1
                ? t("queue.pendingOne")
                : t("queue.pendingMany", { count: pendingVerifications })
              : t("queue.empty")}
          </p>
          <Link
            href="/admin/verifications"
            className="text-primary inline-flex items-center gap-1 text-sm font-medium hover:underline"
          >
            {t("queue.open")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="shadow-xs">
      <CardContent className="pt-4">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
