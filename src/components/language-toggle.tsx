"use client";

import { useTransition } from "react";
import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLocale } from "@/app/actions-i18n";

export function LanguageToggle() {
  const [pending, startTransition] = useTransition();
  const locale = useLocale();
  const t = useTranslations("Common");

  function handleSelect(next: "pt-PT" | "en") {
    startTransition(() => setLocale(next));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={pending}
        aria-label={t("language")}
        className="hover:bg-accent focus-visible:ring-ring flex h-9 items-center gap-1 rounded-md px-2 text-sm font-medium outline-none focus-visible:ring-2 disabled:opacity-50"
      >
        <Languages className="h-4 w-4" />
        <span className="text-xs font-semibold uppercase">
          {locale === "en" ? "EN" : "PT"}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => handleSelect("pt-PT")}
          aria-current={locale === "pt-PT" ? "true" : undefined}
        >
          {t("portuguese")}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleSelect("en")}
          aria-current={locale === "en" ? "true" : undefined}
        >
          {t("english")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
