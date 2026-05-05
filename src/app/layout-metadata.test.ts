import { describe, it, expect, vi } from "vitest";

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "--font-sans" }),
  JetBrains_Mono: () => ({ variable: "--font-mono" }),
}));

vi.mock("@/components/ui/sonner", () => ({
  Toaster: () => null,
}));

vi.mock("next-intl", () => ({
  NextIntlClientProvider: ({ children }: { children: React.ReactNode }) =>
    children,
}));

vi.mock("next-intl/server", () => ({
  getLocale: () => Promise.resolve("pt-PT"),
  getMessages: () => Promise.resolve({}),
}));

const { metadata, viewport } = await import("./layout");

describe("root layout metadata", () => {
  it("declares the favicon icons under /favicon", () => {
    const icons = metadata.icons as {
      icon: { url: string }[];
      shortcut: string;
      apple: { url: string };
    };
    const urls = icons.icon.map((i) => i.url);
    expect(urls).toContain("/favicon/favicon.ico");
    expect(urls).toContain("/favicon/favicon.svg");
    expect(urls).toContain("/favicon/favicon-96x96.png");
    expect(icons.shortcut).toBe("/favicon/favicon.ico");
    expect(icons.apple.url).toBe("/favicon/apple-touch-icon.png");
  });

  it("points the manifest at the public/favicon location", () => {
    expect(metadata.manifest).toBe("/favicon/site.webmanifest");
  });

  it("declares Apple web-app capability", () => {
    expect(metadata.appleWebApp).toMatchObject({
      title: "so1kartinha",
      capable: true,
    });
  });

  it("sets the viewport theme color to the brand blue", () => {
    expect(viewport.themeColor).toBe("#13507a");
  });
});
