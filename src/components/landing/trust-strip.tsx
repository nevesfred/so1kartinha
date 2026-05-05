import { BadgeCheck, Camera, Filter, Heart, MessageCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

type TrustItem = {
  icon: string;
  label: string;
};

const ICON_MAP: Record<string, { Icon: LucideIcon; color: string }> = {
  verified: { Icon: BadgeCheck, color: "text-cv-blue" },
  contact: { Icon: MessageCircle, color: "text-primary" },
  photos: { Icon: Camera, color: "text-cv-red" },
  filters: { Icon: Filter, color: "text-primary" },
  free: { Icon: Heart, color: "text-cv-red" },
};

export async function TrustStrip() {
  const t = await getTranslations("TrustStrip");
  const items = t.raw("items") as TrustItem[];

  return (
    <section
      aria-label={t("title")}
      className="border-border border-y bg-muted/30 px-4 py-6 sm:px-6 sm:py-8"
    >
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5">
        {items.map((item) => {
          const mapping = ICON_MAP[item.icon] ?? ICON_MAP.verified;
          const { Icon, color } = mapping;
          return (
            <li
              key={item.icon}
              className="bg-background border-border flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-sm sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Icon className={`${color} h-4 w-4 shrink-0 sm:h-5 sm:w-5`} />
              <span className="truncate">{item.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
