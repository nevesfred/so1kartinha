import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Hero } from "@/components/landing/hero";
import { Culture } from "@/components/landing/culture";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ForWho } from "@/components/landing/for-who";
import { TrustStrip } from "@/components/landing/trust-strip";
import { Faq } from "@/components/landing/faq";
import { CtaFooter } from "@/components/landing/cta-footer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("LandingMeta");
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Culture />
      <HowItWorks />
      <ForWho />
      <TrustStrip />
      <Faq />
      <CtaFooter />
    </>
  );
}
