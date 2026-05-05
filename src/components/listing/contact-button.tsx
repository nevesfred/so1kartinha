import Link from "next/link";
import { AtSign, Mail, MessageCircle, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M13.5 21v-7.5h2.55l.38-2.96H13.5V8.7c0-.85.24-1.43 1.46-1.43h1.55V4.6c-.27-.04-1.18-.12-2.24-.12-2.22 0-3.74 1.36-3.74 3.85v2.21H8v2.96h2.53V21h2.97z" />
    </svg>
  );
}

type Method = "whatsapp" | "email" | "instagram" | "phone" | "facebook";

const config = {
  whatsapp: {
    icon: MessageCircle,
    buildHref: (v: string) => `https://wa.me/${v.replace(/\D/g, "")}`,
  },
  email: {
    icon: Mail,
    buildHref: (v: string) => `mailto:${v}`,
  },
  instagram: {
    icon: AtSign,
    buildHref: (v: string) =>
      `https://instagram.com/${v.replace(/^@/, "")}`,
  },
  phone: {
    icon: Phone,
    buildHref: (v: string) => `tel:${v.replace(/\s/g, "")}`,
  },
  facebook: {
    icon: FacebookIcon,
    buildHref: (v: string) => {
      const trimmed = v.trim();
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      const path = trimmed
        .replace(/^@/, "")
        .replace(/^(?:www\.)?facebook\.com\//i, "")
        .replace(/^(?:www\.)?fb\.com\//i, "");
      return `https://www.facebook.com/${path}`;
    },
  },
} as const;

type Props = {
  method: Method;
  value: string;
  size?: "default" | "compact";
};

export async function ContactButton({ method, value, size = "default" }: Props) {
  const c = config[method];
  const Icon = c.icon;
  const t = await getTranslations("ContactButton");
  const label = t(`labels.${method}`);
  const shortLabel = t(`shortLabels.${method}`);

  if (size === "compact") {
    return (
      <Link
        href={c.buildHref(value)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants(), "h-10 shrink-0 px-4 text-sm")}
      >
        <Icon className="mr-2 h-4 w-4" />
        {shortLabel}
      </Link>
    );
  }

  return (
    <Link
      href={c.buildHref(value)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants(),
        "h-12 w-full text-base sm:w-auto sm:px-8",
      )}
    >
      <Icon className="mr-2 h-5 w-5" />
      {label}
    </Link>
  );
}
