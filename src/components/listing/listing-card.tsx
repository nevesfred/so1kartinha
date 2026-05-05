import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Luggage, Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { formatDate, formatDateRange, formatPrice } from "@/lib/format";

type Props = {
  id: string;
  kind: "offer" | "request";
  originCity: string;
  destinationCity: string;
  departureDate: string;
  departureDateTo?: string | null;
  availableKg: number;
  priceCents: number | null;
  photoUrl: string | null;
  ownerName: string | null;
  ownerVerified: boolean;
};

export async function ListingCard({
  id,
  kind,
  originCity,
  destinationCity,
  departureDate,
  departureDateTo,
  availableKg,
  priceCents,
  photoUrl,
  ownerName,
  ownerVerified,
}: Props) {
  const t = await getTranslations("ListingCard");
  const isOffer = kind === "offer";
  return (
    <Link
      href={`/listings/${id}`}
      className="group focus-visible:ring-ring/60 flex flex-col gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      <div className="bg-muted relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-black/5 transition-shadow duration-300 group-hover:shadow-lg dark:ring-white/10">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={`${originCity} → ${destinationCity}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="from-muted to-muted/60 flex h-full w-full items-center justify-center bg-gradient-to-br">
            {isOffer ? (
              <Luggage className="text-muted-foreground/40 h-14 w-14" />
            ) : (
              <Search className="text-muted-foreground/40 h-14 w-14" />
            )}
          </div>
        )}
        <div className="bg-background/95 ring-foreground/5 absolute right-3 bottom-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 backdrop-blur">
          {isOffer && priceCents !== null
            ? `${formatPrice(priceCents)}/kg`
            : t("seekingTraveler")}
        </div>
      </div>
      <div className="flex flex-col gap-1 px-1">
        <div className="flex items-center gap-1.5 text-base font-semibold tracking-tight">
          <span className="truncate">{originCity}</span>
          <ArrowRight className="text-muted-foreground h-4 w-4 shrink-0" />
          <span className="truncate">{destinationCity}</span>
        </div>
        <p className="text-muted-foreground text-sm">
          {isOffer
            ? t("dateKg", { date: formatDate(departureDate), kg: availableKg })
            : t("dateKgRequest", {
                date: formatDateRange(departureDate, departureDateTo),
                kg: availableKg,
              })}
        </p>
        <div className="text-muted-foreground mt-0.5 flex items-center gap-1 text-sm">
          <span className="truncate">{ownerName ?? t("anonymous")}</span>
          {ownerVerified && (
            <BadgeCheck
              className="text-primary h-4 w-4 shrink-0"
              aria-label={t("verifiedAria")}
            />
          )}
        </div>
      </div>
    </Link>
  );
}
