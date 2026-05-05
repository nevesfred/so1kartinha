import Link from "next/link";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/(auth)/actions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProfileEditForm } from "@/components/profile/profile-edit-form";
import { EmailChangeForm } from "@/components/profile/email-change-form";
import { PasswordChangeForm } from "@/components/profile/password-change-form";
import { ListingStatusBadge } from "@/components/profile/listing-status-badge";
import { formatDate, formatDateRange, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export default async function ProfilePage() {
  const t = await getTranslations("Profile");
  const user = await requireUser();
  const supabase = await createClient();

  const [{ data: profile }, { data: listings }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("listings")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const displayName = profile?.display_name ?? null;
  const avatarUrl = profile?.avatar_url ?? null;
  const isVerified = profile?.is_verified ?? false;
  const initials = (displayName ?? user.email ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Avatar className="size-20">
            {avatarUrl && (
              <AvatarImage src={avatarUrl} alt={displayName ?? ""} />
            )}
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold">
                {displayName ?? t("no_name")}
              </h1>
              {isVerified && (
                <Badge
                  variant="secondary"
                  className="gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                >
                  <BadgeCheck className="size-3" />
                  {t("verified")}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        {/* Verification CTA */}
        {!isVerified && (
          <Card className="border-amber-200 bg-amber-50 ring-amber-200 dark:border-amber-800/40 dark:bg-amber-900/10 dark:ring-amber-800/40">
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-medium">{t("not_verified_title")}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("not_verified_description")}
                  </p>
                </div>
              </div>
              <Link
                href="/profile/verification"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "shrink-0 border-amber-300 hover:bg-amber-100 dark:border-amber-700 dark:hover:bg-amber-900/30",
                )}
              >
                {t("verify_identity")}
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Edit profile */}
        <Card>
          <CardHeader>
            <CardTitle>{t("edit_profile_title")}</CardTitle>
            <CardDescription>{t("edit_profile_description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileEditForm
              displayName={displayName}
              avatarUrl={avatarUrl}
              bio={profile?.bio ?? null}
              defaultContactMethod={profile?.default_contact_method ?? null}
              defaultContactValue={profile?.default_contact_value ?? null}
            />
          </CardContent>
        </Card>

        {/* Account — email + password */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("email_title")}</CardTitle>
              <CardDescription>{t("email_description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <EmailChangeForm currentEmail={user.email ?? ""} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("password_title")}</CardTitle>
              <CardDescription>{t("password_description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordChangeForm />
            </CardContent>
          </Card>
        </div>

        {/* My listings */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("my_listings")}</h2>
            <Link
              href="/listings/new"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              {t("advertise_now")}
            </Link>
          </div>

          {!listings || listings.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                <p className="text-muted-foreground">{t("no_listings")}</p>
                <Link
                  href="/listings/new"
                  className={buttonVariants({ variant: "default" })}
                >
                  {t("create_first_listing")}
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => {
                const isOffer = listing.kind === "offer";
                return (
                  <Link
                    key={listing.id}
                    href={`/listings/${listing.id}`}
                    className="group flex flex-col gap-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-shadow hover:ring-foreground/20 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-tight">
                        {listing.origin_city} → {listing.destination_city}
                      </p>
                      <ListingStatusBadge status={listing.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {isOffer
                        ? formatDate(listing.departure_date)
                        : formatDateRange(
                            listing.departure_date,
                            listing.departure_date_to,
                          )}{" "}
                      ·{" "}
                      {isOffer
                        ? t("kg_available", { kg: listing.available_kg })
                        : t("kg_needed", { kg: listing.available_kg })}
                    </p>
                    <p className="mt-auto text-sm font-semibold">
                      {isOffer && listing.price_cents !== null
                        ? formatPrice(listing.price_cents)
                        : t("seekingTraveler")}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <Separator />

        {/* Session card */}
        <Card>
          <CardHeader>
            <CardTitle>{t("session_title")}</CardTitle>
            <CardDescription>
              {t("session_description", { email: user.email ?? "" })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={signOut}>
              <Button
                type="submit"
                variant="destructive"
                className="w-full sm:w-auto"
              >
                {t("sign_out")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
