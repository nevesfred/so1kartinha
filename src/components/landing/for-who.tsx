import { Plane, Package } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function ForWho() {
  const t = await getTranslations("ForWho");
  const travelerBullets = t.raw("traveler.bullets") as string[];
  const senderBullets = t.raw("sender.bullets") as string[];

  return (
    <section className="px-4 py-12 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-3 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-muted-foreground mx-auto max-w-xl text-sm sm:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          {/* Para quem viaja */}
          <div className="border-border from-primary/8 flex flex-col gap-4 rounded-2xl border bg-gradient-to-br to-transparent p-5 sm:gap-5 sm:rounded-3xl sm:p-8">
            <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-2xl sm:h-14 sm:w-14">
              <Plane className="text-primary h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-primary text-xs font-semibold tracking-wide uppercase sm:text-sm">
                {t("traveler.tagline")}
              </p>
              <h3 className="text-xl font-bold sm:text-2xl">
                {t("traveler.title")}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed text-pretty sm:text-base">
                {t("traveler.description")}
              </p>
            </div>
            <ul className="text-muted-foreground flex flex-col gap-2 text-sm">
              {travelerBullets.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-primary mt-px font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Para quem precisa de espaço */}
          <div className="border-border from-cv-blue/5 flex flex-col gap-4 rounded-2xl border bg-gradient-to-br to-transparent p-5 sm:gap-5 sm:rounded-3xl sm:p-8">
            <div className="bg-cv-blue/10 flex h-12 w-12 items-center justify-center rounded-2xl sm:h-14 sm:w-14">
              <Package className="text-cv-blue h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-cv-blue text-xs font-semibold tracking-wide uppercase sm:text-sm">
                {t("sender.tagline")}
              </p>
              <h3 className="text-xl font-bold text-balance sm:text-2xl">
                {t("sender.title")}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed text-pretty sm:text-base">
                {t("sender.description")}
              </p>
            </div>
            <ul className="text-muted-foreground flex flex-col gap-2 text-sm">
              {senderBullets.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-cv-blue mt-px font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
