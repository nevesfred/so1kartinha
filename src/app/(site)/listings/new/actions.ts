"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type CreateState = { error: string | null } | null;

const today = () => new Date().toISOString().slice(0, 10);

export async function createListing(
  _prev: CreateState,
  formData: FormData,
): Promise<CreateState> {
  const t = await getTranslations("ListingsNew");
  const baseFields = {
    origin_city: z.string().min(2, t("err.originMissing")).max(100),
    destination_city: z.string().min(2, t("err.destinationMissing")).max(100),
    departure_date: z
      .string()
      .min(1, t("err.departureMissing"))
      .refine((v) => v >= today(), t("err.departureFuture")),
    available_kg: z.coerce
      .number({ message: t("err.kgInvalid") })
      .positive(t("err.kgPositive"))
      .max(50, t("err.kgMax")),
    description: z
      .string()
      .min(10, t("err.descriptionShort"))
      .max(2000, t("err.descriptionLong")),
    contact_method: z.enum([
      "whatsapp",
      "email",
      "instagram",
      "phone",
      "facebook",
    ]),
    contact_value: z.string().min(2, t("err.contactMissing")).max(120),
  };
  const offerSchema = z.object({
    kind: z.literal("offer"),
    ...baseFields,
    price_eur: z.coerce
      .number({ message: t("err.priceInvalid") })
      .positive(t("err.pricePositive"))
      .max(10000, t("err.priceMax")),
  });
  const requestSchema = z
    .object({
      kind: z.literal("request"),
      ...baseFields,
      departure_date_to: z
        .string()
        .min(1, t("err.departureToMissing"))
        .refine((v) => v >= today(), t("err.departureFuture")),
    })
    .refine((v) => v.departure_date_to >= v.departure_date, {
      message: t("err.dateRangeInvalid"),
      path: ["departure_date_to"],
    });
  const schema = z.discriminatedUnion("kind", [offerSchema, requestSchema]);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: t("err.notAuthenticated") };

  const rawKind = formData.get("kind") ?? "offer";
  const input: Record<string, FormDataEntryValue | null> = {
    kind: rawKind,
    origin_city: formData.get("origin_city"),
    destination_city: formData.get("destination_city"),
    departure_date: formData.get("departure_date"),
    available_kg: formData.get("available_kg"),
    description: formData.get("description"),
    contact_method: formData.get("contact_method"),
    contact_value: formData.get("contact_value"),
  };
  if (rawKind === "offer") input.price_eur = formData.get("price_eur");
  if (rawKind === "request")
    input.departure_date_to = formData.get("departure_date_to") ?? "";

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t("err.invalidData") };
  }

  const admin = createAdminClient();

  const { data: listing, error } = await admin
    .from("listings")
    .insert({
      owner_id: user.id,
      kind: parsed.data.kind,
      origin_city: parsed.data.origin_city,
      destination_city: parsed.data.destination_city,
      departure_date: parsed.data.departure_date,
      departure_date_to:
        parsed.data.kind === "request" ? parsed.data.departure_date_to : null,
      available_kg: parsed.data.available_kg,
      price_cents:
        parsed.data.kind === "offer"
          ? Math.round(parsed.data.price_eur * 100)
          : null,
      description: parsed.data.description,
      contact_method: parsed.data.contact_method,
      contact_value: parsed.data.contact_value,
      status: "active",
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  const ALLOWED_PHOTO_TYPES: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
  const MAX_PHOTOS = 10;

  const photos = formData.getAll("photos").slice(0, MAX_PHOTOS);
  let position = 0;
  for (const photo of photos) {
    if (!(photo instanceof File) || photo.size === 0) continue;
    const ext = ALLOWED_PHOTO_TYPES[photo.type];
    if (!ext) continue;
    if (photo.size > MAX_PHOTO_BYTES) continue;
    const path = `${user.id}/${listing.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await admin.storage
      .from("listing-photos")
      .upload(path, photo, { contentType: photo.type, upsert: false });
    if (uploadError) continue;
    await admin.from("listing_photos").insert({
      listing_id: listing.id,
      storage_path: path,
      position: position++,
    });
  }

  revalidatePath("/");
  redirect(`/listings/${listing.id}`);
}
