import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getProfile } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserMenu } from "@/components/user-menu";
import { LanguageToggle } from "@/components/language-toggle";

export async function SiteNavbar() {
  const [profile, t] = await Promise.all([
    getProfile(),
    getTranslations("Navbar"),
  ]);

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 w-full border-b backdrop-blur">
      <div className="isolate mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-semibold tracking-tight sm:text-lg"
          >
            <Image
              src="/logo.png"
              alt="so1kartinha"
              width={28}
              height={28}
              priority
              className="h-7 w-7 rounded-md"
            />
            <span>so1kartinha</span>
          </Link>
          <Link
            href="/home"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            aria-label={t("listings")}
          >
            <Search className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">{t("listings")}</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {profile ? (
            <>
              <Link
                href="/listings/new"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
                aria-label={t("advertise")}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">{t("advertise")}</span>
              </Link>
              {profile.is_verified && (
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {t("verifiedBadge")}
                </Badge>
              )}
              <LanguageToggle />
              <UserMenu
                displayName={profile.display_name}
                avatarUrl={profile.avatar_url}
                isAdmin={profile.is_admin}
              />
            </>
          ) : (
            <>
              <LanguageToggle />
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                {t("signIn")}
              </Link>
              <Link href="/signup" className={buttonVariants({ size: "sm" })}>
                {t("signUp")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
