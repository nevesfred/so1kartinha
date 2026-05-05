import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZE_MAP = {
  sm: 32,
  md: 64,
  lg: 96,
} as const;

type LogoSpinnerProps = {
  size?: keyof typeof SIZE_MAP;
  label?: string;
  className?: string;
};

export function LogoSpinner({
  size = "md",
  label,
  className,
}: LogoSpinnerProps) {
  const px = SIZE_MAP[size];
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center", className)}
    >
      <Image
        src="/logo-complete.png"
        alt=""
        width={px}
        height={px}
        className="animate-spin-slow"
        priority={false}
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </div>
  );
}
