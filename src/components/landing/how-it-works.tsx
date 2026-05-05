import { Megaphone, MessageCircle, Handshake } from "lucide-react";
import { getTranslations } from "next-intl/server";

const stepIcons = [Megaphone, MessageCircle, Handshake];

export async function HowItWorks() {
  const t = await getTranslations("HowItWorks");
  const steps = t.raw("steps") as {
    number: string;
    title: string;
    description: string;
  }[];

  return (
    <section className="bg-muted/40 border-border border-y px-4 py-12 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-3 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="text-muted-foreground mx-auto max-w-xl text-sm text-pretty sm:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
          {steps.map((step, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={step.number} className="flex flex-col gap-3 sm:gap-4">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="bg-primary/10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12">
                    <Icon className="text-primary h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <span className="text-muted-foreground/40 mt-1 text-3xl leading-none font-black sm:mt-2 sm:text-4xl">
                    {step.number}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <h3 className="text-lg font-semibold sm:text-xl">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed text-pretty sm:text-base">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
