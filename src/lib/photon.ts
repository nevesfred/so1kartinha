const ENDPOINT = "https://photon.komoot.io/api/";

const CITY_VALUES = new Set([
  "city",
  "town",
  "village",
  "hamlet",
  "municipality",
]);

type PhotonFeature = {
  properties: {
    osm_id?: number;
    osm_type?: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    country?: string;
    state?: string;
    city?: string;
  };
};

export type CitySuggestion = {
  id: string;
  label: string;
  kind: "city" | "airport";
};

const SUPPORTED_LANGS = new Set(["de", "en", "fr"]);

export async function searchCities(
  query: string,
  signal?: AbortSignal,
  lang?: string,
): Promise<CitySuggestion[]> {
  const params = new URLSearchParams({ q: query, limit: "10" });
  const normalized = lang?.toLowerCase().split("-")[0];
  if (normalized && SUPPORTED_LANGS.has(normalized)) {
    params.set("lang", normalized);
  }

  const res = await fetch(`${ENDPOINT}?${params.toString()}`, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { features?: PhotonFeature[] };

  const seen = new Set<string>();
  const out: CitySuggestion[] = [];
  for (const f of data.features ?? []) {
    const p = f.properties;
    if (!p?.name) continue;

    const isCity = p.osm_key === "place" && p.osm_value && CITY_VALUES.has(p.osm_value);
    const isAirport = p.osm_key === "aeroway" && p.osm_value === "aerodrome";
    if (!isCity && !isAirport) continue;

    const parts = isAirport
      ? [p.name, p.city, p.country]
      : [p.name, p.country];
    const label = parts.filter(Boolean).join(", ");
    if (!label || seen.has(label)) continue;
    seen.add(label);

    const id = `${p.osm_type ?? "X"}${p.osm_id ?? label}`;
    out.push({ id, label, kind: isAirport ? "airport" : "city" });
    if (out.length >= 8) break;
  }
  return out;
}
