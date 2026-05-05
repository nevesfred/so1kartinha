import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { NewListingForm } from "@/components/listing/new-listing-form";

export default async function NewListingPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("default_contact_method, default_contact_value")
    .eq("id", user.id)
    .maybeSingle();

  const t = await getTranslations("ListingsNew");
  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>
      <NewListingForm
        defaultContactMethod={profile?.default_contact_method ?? null}
        defaultContactValue={profile?.default_contact_value ?? null}
      />
    </section>
  );
}
