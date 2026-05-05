"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";

export type SubmitVerificationState = { error: string | null } | null;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_BYTES = 10 * 1024 * 1024;

const schema = z.object({
  document_type: z.enum(["national_id", "passport", "drivers_license", "other"]),
});

export async function submitVerification(
  _prev: SubmitVerificationState,
  formData: FormData,
): Promise<SubmitVerificationState> {
  const t = await getTranslations("AuthMessages");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: t("session_expired") };

  const parsed = schema.safeParse({
    document_type: formData.get("document_type"),
  });
  if (!parsed.success) {
    return { error: t("invalid_document_type") };
  }

  const file = formData.get("document");
  if (!(file instanceof File) || file.size === 0) {
    return { error: t("attach_document") };
  }
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    return { error: t("accepted_formats") };
  }
  if (file.size > MAX_BYTES) {
    return { error: t("file_too_large") };
  }

  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("verification-documents")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    return { error: `${t("upload_failed")}: ${uploadError.message}` };
  }

  const { error: insertError } = await supabase
    .from("verifications")
    .insert({
      user_id: user.id,
      document_type: parsed.data.document_type,
      document_path: path,
    });
  if (insertError) {
    await supabase.storage.from("verification-documents").remove([path]);
    return { error: insertError.message };
  }

  revalidatePath("/profile/verification");
  revalidatePath("/profile");
  redirect("/profile/verification?submitted=1");
}
