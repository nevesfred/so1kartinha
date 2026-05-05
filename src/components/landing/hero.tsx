import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Luggage } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type HeroCard = {
  key: string;
  href: string | null;
  route: string;
  details: string;
  price: string;
};

export async function Hero() {
  const t = await getTranslations("Hero");
  const tCard = await getTranslations("ListingCard");

  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data: listings } = await supabase
    .from("listings")
    .select(
      "id, origin_city, destination_city, departure_date, available_kg, price_cents",
    )
    .eq("status", "active")
    .eq("kind", "offer")
    .gte("departure_date", today)
    .order("created_at", { ascending: false })
    .limit(3);

  let cards: HeroCard[];
  if (listings && listings.length > 0) {
    cards = listings.map((l) => ({
      key: l.id,
      href: `/listings/${l.id}`,
      route: `${l.origin_city} → ${l.destination_city}`,
      details: tCard("dateKg", {
        date: formatDate(l.departure_date),
        kg: l.available_kg,
      }),
      price: l.price_cents !== null ? `${formatPrice(l.price_cents)}/kg` : "",
    }));
  } else {
    const sampleCards = t.raw("sample_cards") as {
      route: string;
      details: string;
      price: string;
    }[];
    cards = sampleCards.map((c, i) => ({
      key: `sample-${i}`,
      href: null,
      route: c.route,
      details: c.details,
      price: c.price,
    }));
  }

  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-16 sm:px-6 sm:pt-24 sm:pb-28">
      <div
        aria-hidden
        className="bg-primary/10 pointer-events-none absolute -top-24 -right-24 h-[280px] w-[280px] rounded-full blur-3xl sm:-top-16 sm:-right-16 sm:h-[400px] sm:w-[400px]"
      />
      <div
        aria-hidden
        className="bg-cv-blue/15 pointer-events-none absolute -bottom-32 -left-24 h-[260px] w-[260px] rounded-full blur-3xl sm:h-[350px] sm:w-[350px]"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:gap-16">
        <div className="flex flex-1 flex-col gap-5 text-center sm:gap-6 lg:text-left">
          <div className="bg-primary/10 text-primary mx-auto inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-medium sm:px-4 sm:py-1.5 sm:text-sm lg:mx-0">
            <Luggage className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {t("badge")}
          </div>

          <h1 className="animate-in fade-in slide-in-from-bottom-4 text-balance text-3xl font-bold tracking-tight duration-700 sm:text-5xl md:text-6xl">
            {t("title_part1")}{" "}
            <span className="text-primary">{t("title_highlight")}</span>
          </h1>

          <p className="text-muted-foreground animate-in fade-in mx-auto max-w-lg text-base text-pretty duration-700 delay-150 sm:text-xl lg:mx-0">
            {t("subtitle")}
          </p>

          <div className="animate-in fade-in flex w-full flex-col gap-3 duration-700 delay-300 sm:w-auto sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/home"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 w-full px-6 text-base sm:w-auto sm:px-8",
              )}
            >
              {t("cta_primary")}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
            <Link
              href="/listings/new"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 w-full px-6 text-base sm:w-auto sm:px-8",
              )}
            >
              {t("cta_secondary")}
            </Link>
          </div>
        </div>

        <div className="relative flex w-full max-w-sm shrink-0 flex-col items-center gap-5 lg:max-w-md">
          <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
            <div
              aria-hidden
              className="from-primary/20 via-cv-blue/15 to-cv-red/10 absolute inset-0 -z-10 rounded-full bg-gradient-to-br blur-2xl"
            />
            <Image
              src="/logo-complete.png"
              alt={t("logo_alt")}
              width={320}
              height={320}
              priority
              className="animate-float-slow h-full w-full object-contain drop-shadow-2xl"
            />
          </div>

          <ul
            aria-label={t("preview_label")}
            className="flex w-full flex-col gap-3"
          >
            {cards.map((card) => {
              const inner = (
                <>
                  <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12">
                    <Luggage className="text-primary h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="truncate font-semibold">{card.route}</p>
                    <p className="text-muted-foreground truncate text-xs sm:text-sm">
                      {card.details}
                    </p>
                  </div>
                  {card.price ? (
                    <div className="ml-auto shrink-0 text-right">
                      <p className="text-primary text-sm font-bold sm:text-base">
                        {card.price}
                      </p>
                    </div>
                  ) : null}
                </>
              );
              const baseClass =
                "bg-card border-border flex items-center gap-3 rounded-2xl border p-3 shadow-sm sm:gap-4 sm:p-4";
              return (
                <li key={card.key}>
                  {card.href ? (
                    <Link
                      href={card.href}
                      className={cn(
                        baseClass,
                        "hover:border-primary/40 transition-colors",
                      )}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className={baseClass}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
