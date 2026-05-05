import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

type CultureItem = {
  title: string;
  description: string;
};

const ACCENT_BORDERS = ["border-cv-blue", "border-cv-red", "border-cv-yellow"];

export async function Culture() {
  const t = await getTranslations("Culture");
  const paragraphs = t.raw("paragraphs") as string[];
  const items = t.raw("items") as CultureItem[];

  return (
    <section className="relative px-4 py-12 sm:px-6 sm:py-20">
      <div
        aria-hidden
        className="from-cv-blue absolute inset-x-0 top-0 h-1 w-full bg-gradient-to-r via-white to-cv-red"
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex flex-col gap-5 sm:gap-6">
          <span className="text-cv-blue inline-flex w-fit items-center gap-2 text-xs font-semibold tracking-widest uppercase sm:text-sm">
            <span
              aria-hidden
              className="bg-cv-blue h-1.5 w-1.5 rounded-full"
            />
            {t("eyebrow")}
          </span>

          <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>

          <div className="text-muted-foreground flex flex-col gap-3 text-sm leading-relaxed text-pretty sm:text-base">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="border-cv-blue/30 bg-cv-blue/5 mt-2 flex items-baseline gap-3 self-start rounded-2xl border px-4 py-3 sm:px-5 sm:py-4">
            <span className="text-cv-blue text-2xl font-bold sm:text-3xl">
              {t("diasporaStat.value")}
            </span>
            <span className="text-foreground/80 text-xs sm:text-sm">
              {t("diasporaStat.label")}
            </span>
          </div>
        </div>

        <ul className="flex flex-col gap-3 sm:gap-4">
          {items.map((item, i) => (
            <li
              key={item.title}
              className={cn(
                "border-border bg-card animate-in fade-in slide-in-from-right-2 flex flex-col gap-1 rounded-2xl border border-l-4 p-4 shadow-sm duration-700 sm:p-5",
                ACCENT_BORDERS[i % ACCENT_BORDERS.length],
              )}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <h3 className="text-base font-semibold sm:text-lg">
                {item.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
