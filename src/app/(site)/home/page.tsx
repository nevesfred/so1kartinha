import Link from "next/link";
import { Plane } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { ListingCard } from "@/components/listing/listing-card";
import {
  ListingFilters,
  type ListingFiltersValues,
} from "@/components/listing/listing-filters";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function generateMetadata() {
  const t = await getTranslations("ListingsHome");
  return { title: t("metaTitle") };
}

type Kind = "offer" | "request";

type SearchParams = Promise<{
  origin?: string;
  destination?: string;
  from?: string;
  to?: string;
  kg?: string;
  kind?: string;
}>;

function buildHref(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const q = sp.toString();
  return q ? `/home?${q}` : "/home";
}

export default async function HomeListingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const kind: Kind = params.kind === "request" ? "request" : "offer";
  const filters: ListingFiltersValues = {
    origin: params.origin?.trim() || undefined,
    destination: params.destination?.trim() || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
    kg: params.kg || undefined,
  };

  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const minDeparture = filters.from && filters.from > today ? filters.from : today;

  let query = supabase
    .from("listings")
    .select(
      "id, owner_id, kind, origin_city, destination_city, departure_date, departure_date_to, available_kg, price_cents, photos:listing_photos(storage_path, position)",
    )
    .eq("status", "active")
    .eq("kind", kind);

  if (kind === "offer") {
    query = query.gte("departure_date", minDeparture);
    if (filters.to) query = query.lte("departure_date", filters.to);
  } else {
    // request: a janela vive enquanto departure_date_to ainda não passou.
    query = query.gte("departure_date_to", today);
    if (filters.from) query = query.gte("departure_date_to", filters.from);
    if (filters.to) query = query.lte("departure_date", filters.to);
  }

  if (filters.origin) query = query.ilike("origin_city", `%${filters.origin}%`);
  if (filters.destination)
    query = query.ilike("destination_city", `%${filters.destination}%`);
  if (filters.kg) {
    const kgNum = Number(filters.kg);
    if (Number.isFinite(kgNum) && kgNum > 0) {
      query = query.gte("available_kg", kgNum);
    }
  }

  const { data: listings } = await query
    .order("created_at", { ascending: false })
    .limit(60);

  const ownerIds = [...new Set((listings ?? []).map((l) => l.owner_id))];
  const profilesById = new Map<
    string,
    { display_name: string | null; is_verified: boolean }
  >();

  if (ownerIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name, is_verified")
      .in("id", ownerIds);
    for (const p of profiles ?? []) {
      profilesById.set(p.id, {
        display_name: p.display_name,
        is_verified: p.is_verified,
      });
    }
  }

  const total = listings?.length ?? 0;
  const hasFilters = Boolean(
    filters.origin || filters.destination || filters.from || filters.to || filters.kg,
  );

  const t = await getTranslations("ListingsHome");

  const tabs: { value: Kind; label: string }[] = [
    { value: "offer", label: t("tabOffer") },
    { value: "request", label: t("tabRequest") },
  ];

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="text-muted-foreground max-w-xl text-base">
          {t("subtitle")}
        </p>
      </div>

      <div
        role="tablist"
        aria-label={t("kindTabsLabel")}
        className="bg-muted inline-flex w-fit rounded-lg p-1"
      >
        {tabs.map((tab) => {
          const active = tab.value === kind;
          return (
            <Link
              key={tab.value}
              role="tab"
              aria-selected={active}
              href={buildHref({
                kind: tab.value === "offer" ? undefined : tab.value,
                origin: filters.origin,
                destination: filters.destination,
                from: filters.from,
                to: filters.to,
                kg: filters.kg,
              })}
              className={cn(
                "rounded-md px-4 py-1.5 text-sm font-medium transition",
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <ListingFilters values={filters} />

      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {total === 0
            ? t("resultsNone")
            : total === 1
              ? t("resultsOne")
              : t("resultsMany", { count: total })}
        </p>
      </div>

      {!listings || listings.length === 0 ? (
        <div className="bg-muted/40 flex flex-col items-center gap-4 rounded-2xl border border-dashed p-12 text-center">
          <Plane className="text-muted-foreground h-10 w-10" />
          <p className="text-muted-foreground max-w-md">
            {hasFilters ? t("emptyFiltered") : t("emptyInitial")}
          </p>
          <Link href="/listings/new" className={buttonVariants()}>
            {t("ctaNew")}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing) => {
            const owner = profilesById.get(listing.owner_id);
            const sortedPhotos = [...listing.photos].sort(
              (a, b) => a.position - b.position,
            );
            const cover = sortedPhotos[0];
            const photoUrl = cover
              ? supabase.storage
                  .from("listing-photos")
                  .getPublicUrl(cover.storage_path).data.publicUrl
              : null;
            return (
              <ListingCard
                key={listing.id}
                id={listing.id}
                kind={listing.kind}
                originCity={listing.origin_city}
                destinationCity={listing.destination_city}
                departureDate={listing.departure_date}
                departureDateTo={listing.departure_date_to}
                availableKg={listing.available_kg}
                priceCents={listing.price_cents}
                photoUrl={photoUrl}
                ownerName={owner?.display_name ?? null}
                ownerVerified={owner?.is_verified ?? false}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
