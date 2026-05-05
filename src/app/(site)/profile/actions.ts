"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/auth";

export type UpdateProfileState = { error: string | null; ok?: boolean } | null;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const CONTACT_METHODS = [
  "whatsapp",
  "email",
  "instagram",
  "phone",
  "facebook",
] as const;

export async function updateProfile(
  _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const t = await getTranslations("AuthMessages");
  const user = await requireUser();

  const profileSchema = z.object({
    display_name: z
      .string()
      .min(2, t("name_min_2"))
      .max(60, t("name_max_60")),
    bio: z
      .string()
      .max(500, t("bio_max_500"))
      .optional()
      .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
    default_contact_method: z
      .enum(CONTACT_METHODS)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    default_contact_value: z
      .string()
      .max(120, t("contact_value_too_long"))
      .optional()
      .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
  });

  const parsed = profileSchema.safeParse({
    display_name: formData.get("display_name"),
    bio: formData.get("bio") ?? undefined,
    default_contact_method: formData.get("default_contact_method") ?? undefined,
    default_contact_value: formData.get("default_contact_value") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t("invalid_data") };
  }

  const method = parsed.data.default_contact_method ?? null;
  const value = parsed.data.default_contact_value;
  if ((method && !value) || (!method && value)) {
    return {
      error: t("contact_pair_required"),
    };
  }

  let avatarUrl: string | undefined;

  const avatarFile = formData.get("avatar");
  if (avatarFile instanceof File && avatarFile.size > 0) {
    if (!ALLOWED_IMAGE_TYPES.includes(avatarFile.type)) {
      return { error: t("invalid_image_format") };
    }
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return { error: t("image_too_large") };
    }

    const ext = avatarFile.type.split("/")[1] ?? "jpg";
    const filename = `${crypto.randomUUID()}.${ext}`;
    const path = `avatars/${user.id}/${filename}`;

    const adminClient = createAdminClient();
    const { error: uploadError } = await adminClient.storage
      .from("listing-photos")
      .upload(path, avatarFile, {
        contentType: avatarFile.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("[updateProfile] avatar upload failed:", uploadError);
      return { error: t("avatar_upload_error") };
    }

    const { data: urlData } = adminClient.storage
      .from("listing-photos")
      .getPublicUrl(path);

    avatarUrl = urlData.publicUrl;
  }

  const supabase = await createClient();
  const updateData: {
    display_name: string;
    bio: string | null;
    default_contact_method: (typeof CONTACT_METHODS)[number] | null;
    default_contact_value: string | null;
    avatar_url?: string;
  } = {
    display_name: parsed.data.display_name,
    bio: parsed.data.bio ?? null,
    default_contact_method: method,
    default_contact_value: value ?? null,
    ...(avatarUrl !== undefined && { avatar_url: avatarUrl }),
  };

  const { error: updateError } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", user.id);

  if (updateError) {
    console.error("[updateProfile] profiles update failed:", updateError, {
      userId: user.id,
      payload: updateData,
    });
    return { error: t("profile_save_error") };
  }

  revalidatePath("/profile");
  revalidatePath("/");

  return { error: null, ok: true };
}

export async function updateEmail(
  _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const t = await getTranslations("AuthMessages");
  await requireUser();

  const emailSchema = z.object({
    email: z.string().email(t("invalid_email")),
  });

  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t("invalid_email") };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.updateUser(
    { email: parsed.data.email },
    { emailRedirectTo: `${origin}/callback` },
  );

  if (error) {
    return { error: error.message };
  }

  return { error: null, ok: true };
}

export async function updatePassword(
  _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const t = await getTranslations("AuthMessages");
  const user = await requireUser();

  const passwordSchema = z
    .object({
      current_password: z.string().min(1, t("current_password_required")),
      new_password: z.string().min(8, t("new_password_min_8")),
      confirm_password: z.string(),
    })
    .refine((d) => d.new_password === d.confirm_password, {
      message: t("passwords_dont_match"),
      path: ["confirm_password"],
    });

  const parsed = passwordSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t("invalid_data") };
  }

  const supabase = await createClient();

  if (!user.email) {
    return { error: t("no_email_associated") };
  }
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current_password,
  });
  if (signInError) {
    return { error: t("current_password_incorrect") };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.new_password,
  });
  if (error) {
    return { error: error.message };
  }

  return { error: null, ok: true };
}
