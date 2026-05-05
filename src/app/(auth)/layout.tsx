import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
      <div
        aria-hidden
        className="bg-primary/15 pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="bg-cv-blue/10 pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full blur-3xl"
      />
      <div className="relative w-full max-w-md space-y-6">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 text-xl font-semibold"
        >
          <Image
            src="/logo.png"
            alt="so1kartinha"
            width={36}
            height={36}
            priority
            className="h-9 w-9 rounded-md"
          />
          so1kartinha
        </Link>
        {children}
      </div>
    </div>
  );
}
