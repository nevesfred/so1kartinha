"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type ReviewState = { error: string | null } | null;

export async function reviewVerification(
  id: string,
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const t = await getTranslations("AdminVerifications");
  const schema = z
    .object({
      decision: z.enum(["approved", "rejected"]),
      notes: z.string().max(500).optional(),
    })
    .refine(
      (d) =>
        d.decision !== "rejected" || (d.notes && d.notes.trim().length >= 3),
      {
        message: t("err.rejectionReason"),
        path: ["notes"],
      },
    );

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: t("err.sessionExpired") };

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.is_admin) return { error: t("err.noPermission") };

  const parsed = schema.safeParse({
    decision: formData.get("decision"),
    notes: formData.get("notes")?.toString().trim() || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t("err.invalidData") };
  }

  const { error } = await supabase
    .from("verifications")
    .update({
      status: parsed.data.decision,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
      reviewer_notes: parsed.data.notes ?? null,
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/verifications");
  revalidatePath(`/admin/verifications/${id}`);
  revalidatePath("/admin");
  redirect("/admin/verifications");
}
