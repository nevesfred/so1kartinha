import { SiteNavbar } from "@/components/site-navbar";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteNavbar />
      <main className="flex-1">{children}</main>
    </>
  );
}
