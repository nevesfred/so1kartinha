import { getTranslations } from "next-intl/server";

export async function Faq() {
  const t = await getTranslations("Faq");
  const items = t.raw("items") as { q: string; a: string }[];

  return (
    <section className="bg-muted/40 border-border border-y px-4 py-12 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-3 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-muted-foreground text-sm sm:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {items.map((faq, i) => (
            <details
              key={i}
              className="border-border group rounded-2xl border bg-white px-4 py-0 open:pb-4 sm:px-6 sm:open:pb-5 dark:bg-transparent"
            >
              <summary className="text-foreground flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-sm font-semibold select-none sm:gap-4 sm:py-5 sm:text-base">
                <span className="text-pretty">{faq.q}</span>
                {/* Chevron rotates on open */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <p className="text-muted-foreground pb-1 text-sm leading-relaxed text-pretty sm:text-base">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
