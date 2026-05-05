import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator } from "@/test/helpers";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const { src, alt, className } = props as {
      src: string;
      alt: string;
      className?: string;
    };
    return <img src={src} alt={alt} className={className} />;
  },
}));

const getProfileMock = vi.fn();
vi.mock("@/lib/auth", () => ({
  getProfile: () => getProfileMock(),
}));

vi.mock("@/components/user-menu", () => ({
  UserMenu: () => <div data-testid="user-menu" />,
}));
vi.mock("@/components/language-toggle", () => ({
  LanguageToggle: () => <div data-testid="language-toggle" />,
}));

import { SiteNavbar } from "./site-navbar";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("SiteNavbar", () => {
  it("brand link contains the logo image and the so1kartinha label", async () => {
    getProfileMock.mockResolvedValueOnce(null);

    await renderRSC(SiteNavbar());

    const brandLink = screen.getByRole("link", { name: /so1kartinha/i });
    expect(brandLink).toHaveAttribute("href", "/");
    const img = brandLink.querySelector("img");
    expect(img).not.toBeNull();
    expect(img!.getAttribute("src")).toContain("logo.png");
    expect(img!.getAttribute("alt")).toBe("so1kartinha");
  });

  it("renders sign-in and sign-up CTAs when there is no profile", async () => {
    getProfileMock.mockResolvedValueOnce(null);

    await renderRSC(SiteNavbar());

    expect(screen.getByText("signIn")).toBeInTheDocument();
    expect(screen.getByText("signUp")).toBeInTheDocument();
    expect(screen.queryByText("advertise")).not.toBeInTheDocument();
  });

  it("renders advertise CTA when there is a profile", async () => {
    getProfileMock.mockResolvedValueOnce({
      display_name: "Alice",
      avatar_url: null,
      is_verified: false,
      is_admin: false,
    });

    await renderRSC(SiteNavbar());

    expect(
      screen.getByRole("link", { name: /advertise/ }),
    ).toHaveAttribute("href", "/listings/new");
  });
});
