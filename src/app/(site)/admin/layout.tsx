import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  const t = await getTranslations("Admin");
  return (
    <>
      <div className="bg-primary/5 border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide uppercase sm:px-6">
          <ShieldCheck className="text-primary h-3.5 w-3.5" />
          <span>{t("nav.backoffice")}</span>
          <span className="text-muted-foreground/60 mx-1">·</span>
          <Link
            href="/admin"
            className="text-muted-foreground hover:text-foreground"
          >
            {t("nav.dashboard")}
          </Link>
          <Link
            href="/admin/verifications"
            className="text-muted-foreground hover:text-foreground"
          >
            {t("nav.verifications")}
          </Link>
        </div>
      </div>
      {children}
    </>
  );
}
