import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Eye,
  Luggage,
  Pencil,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateRange, formatPrice } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ContactButton } from "@/components/listing/contact-button";

type Params = Promise<{ id: string }>;

export default async function ListingDetailPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from("listings")
    .select(
      `id, owner_id, kind, origin_city, destination_city, departure_date,
       departure_date_to, available_kg, price_cents, description,
       contact_method, contact_value, view_count, status,
       photos:listing_photos(storage_path, position)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (!listing) notFound();

  const { data: ownerProfile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, is_verified")
    .eq("id", listing.owner_id)
    .maybeSingle();

  const isOwner = user.id === listing.owner_id;

  if (!isOwner) {
    await supabase.from("listing_views").upsert(
      { listing_id: listing.id, viewer_id: user.id },
      { ignoreDuplicates: true, onConflict: "listing_id,viewer_id" },
    );
  }

  const sortedPhotos = [...listing.photos].sort(
    (a, b) => a.position - b.position,
  );
  const photoUrls = sortedPhotos.map(
    (p) =>
      supabase.storage.from("listing-photos").getPublicUrl(p.storage_path)
        .data.publicUrl,
  );

  const ownerInitials = (ownerProfile?.display_name ?? "?")
    .slice(0, 2)
    .toUpperCase();
  const trip = `${listing.origin_city} → ${listing.destination_city}`;
  const t = await getTranslations("ListingDetail");
  const isOffer = listing.kind === "offer";

  return (
    <>
      <article className="mx-auto flex max-w-4xl flex-col gap-8 px-4 pt-6 pb-32 sm:px-6 sm:pt-10 sm:pb-12">
        <Link
          href="/home"
          className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm transition-colors"
        >
          <ArrowRight className="h-3.5 w-3.5 rotate-180" />
          {t("back")}
        </Link>

        {photoUrls.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-black/5 sm:col-span-2 sm:aspect-[16/9] dark:ring-white/10">
              <Image
                src={photoUrls[0]}
                alt={trip}
                fill
                priority
                sizes="(min-width: 640px) 896px, 100vw"
                className="object-cover"
              />
            </div>
            {photoUrls.slice(1).map((url) => (
              <div
                key={url}
                className="bg-muted relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-black/5 dark:ring-white/10"
              >
                <Image
                  src={url}
                  alt={trip}
                  fill
                  sizes="(min-width: 640px) 448px, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="from-muted to-muted/60 flex aspect-[16/9] items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-black/5 dark:ring-white/10">
            <Luggage className="text-muted-foreground/40 h-16 w-16" />
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <h1 className="flex flex-wrap items-center gap-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              <span>{listing.origin_city}</span>
              <ArrowRight className="text-muted-foreground h-5 w-5 sm:h-6 sm:w-6" />
              <span>{listing.destination_city}</span>
            </h1>
            {isOffer && listing.price_cents !== null ? (
              <div className="flex flex-col gap-0.5 sm:items-end">
                <p className="text-3xl font-semibold tracking-tight">
                  {formatPrice(listing.price_cents)}
                </p>
                <p className="text-muted-foreground text-xs">
                  {t("priceForTrip")}
                </p>
              </div>
            ) : (
              <Badge variant="secondary" className="self-start sm:self-end">
                {t("seekingTraveler")}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="bg-muted text-foreground/80 inline-flex items-center gap-1.5 rounded-full px-3 py-1">
              <Calendar className="h-3.5 w-3.5" />
              {isOffer
                ? formatDate(listing.departure_date)
                : formatDateRange(
                    listing.departure_date,
                    listing.departure_date_to,
                  )}
            </span>
            <span className="bg-muted text-foreground/80 inline-flex items-center gap-1.5 rounded-full px-3 py-1">
              <Luggage className="h-3.5 w-3.5" />
              {isOffer
                ? t("kgAvailable", { kg: listing.available_kg })
                : t("kgNeeded", { kg: listing.available_kg })}
            </span>
            <span className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1">
              <Eye className="h-3.5 w-3.5" />
              {listing.view_count === 1
                ? t("viewsOne")
                : t("viewsMany", { count: listing.view_count })}
            </span>
          </div>
        </div>

        <div className="bg-card flex items-center gap-3 rounded-2xl border p-4 shadow-xs">
          <Avatar className="h-12 w-12">
            {ownerProfile?.avatar_url && (
              <AvatarImage
                src={ownerProfile.avatar_url}
                alt={ownerProfile.display_name ?? ""}
              />
            )}
            <AvatarFallback>{ownerInitials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate font-semibold">
              {ownerProfile?.display_name ?? t("ownerAnonymous")}
              {ownerProfile?.is_verified && (
                <BadgeCheck
                  className="text-primary h-4 w-4 shrink-0"
                  aria-label={t("verifiedAria")}
                />
              )}
            </p>
            <p className="text-muted-foreground text-xs">
              {ownerProfile?.is_verified
                ? t("identityVerified")
                : t("identityNotVerified")}
            </p>
          </div>
        </div>

        {isOwner ? (
          <div className="bg-primary/5 ring-primary/15 flex flex-col gap-3 rounded-2xl p-4 text-sm ring-1 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{t("yourListing")}</Badge>
              <span className="text-muted-foreground">
                {t("yourListingHint")}
              </span>
            </div>
            <Link href="/profile" className={buttonVariants({ variant: "outline" })}>
              <Pencil className="mr-1 h-3.5 w-3.5" />
              {t("manageInProfile")}
            </Link>
          </div>
        ) : (
          <ContactButton
            method={listing.contact_method}
            value={listing.contact_value}
          />
        )}

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("aboutTrip")}</h2>
          <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
            {listing.description}
          </p>
        </div>
      </article>

      {!isOwner && (
        <div className="bg-background/95 supports-[backdrop-filter]:bg-background/85 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur sm:hidden">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold">
                {isOffer && listing.price_cents !== null
                  ? `${formatPrice(listing.price_cents)}/kg`
                  : t("seekingTraveler")}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                {t("kgShort", { kg: listing.available_kg })} ·{" "}
                {isOffer
                  ? formatDate(listing.departure_date)
                  : formatDateRange(
                      listing.departure_date,
                      listing.departure_date_to,
                    )}
              </p>
            </div>
            <ContactButton
              method={listing.contact_method}
              value={listing.contact_value}
              size="compact"
            />
          </div>
        </div>
      )}
    </>
  );
}
