import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function CtaFooter() {
  const t = await getTranslations("CtaFooter");

  return (
    <>
      {/* Final CTA section */}
      <section className="px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center sm:gap-6">
          <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-muted-foreground text-sm text-pretty sm:text-lg">
            {t("subtitle")}
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/listings/new"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 w-full px-6 text-base sm:w-auto sm:px-8",
              )}
            >
              {t("cta_primary")}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
            <Link
              href="/home"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 w-full px-6 text-base sm:w-auto sm:px-8",
              )}
            >
              {t("cta_secondary")}
            </Link>
          </div>
        </div>
      </section>

      {/* Simple footer */}
      <footer className="border-border border-t px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs sm:flex-row sm:text-sm">
          <p className="text-muted-foreground text-center sm:text-left">
            {t("copyright")}
          </p>
          <Link
            href="/home"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {t("footer_link")}
          </Link>
        </div>
      </footer>
    </>
  );
}
