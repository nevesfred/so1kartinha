import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator } from "@/test/helpers";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const { src, alt } = props as { src: string; alt: string };
    return <img src={src} alt={alt} />;
  },
}));

import { ListingCard } from "./listing-card";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

const baseProps = {
  id: "L1",
  kind: "offer" as const,
  originCity: "Lisboa",
  destinationCity: "Paris",
  departureDate: "2026-06-15",
  availableKg: 8,
  priceCents: 400 as number | null,
  photoUrl: null as string | null,
  ownerName: "Alice",
  ownerVerified: false,
};

describe("ListingCard", () => {
  it("links to /listings/<id>", async () => {
    await renderRSC(ListingCard(baseProps));
    expect(screen.getByRole("link")).toHaveAttribute("href", "/listings/L1");
  });

  it("renders origin → destination", async () => {
    await renderRSC(ListingCard(baseProps));
    expect(screen.getByText("Lisboa")).toBeInTheDocument();
    expect(screen.getByText("Paris")).toBeInTheDocument();
  });

  it("renders the formatted EUR price with /kg suffix", async () => {
    await renderRSC(ListingCard(baseProps));
    expect(screen.getByText(/4,00\s*€\/kg/)).toBeInTheDocument();
  });

  it("falls back to anonymous label when ownerName is null", async () => {
    await renderRSC(ListingCard({ ...baseProps, ownerName: null }));
    expect(screen.getByText("anonymous")).toBeInTheDocument();
  });

  it("shows verified badge when ownerVerified is true", async () => {
    await renderRSC(ListingCard({ ...baseProps, ownerVerified: true }));
    expect(screen.getByLabelText("verifiedAria")).toBeInTheDocument();
  });

  it("renders the photo when provided", async () => {
    await renderRSC(
      ListingCard({ ...baseProps, photoUrl: "https://cdn/x.jpg" }),
    );
    expect(screen.getByRole("img", { name: "Lisboa → Paris" })).toHaveAttribute(
      "src",
      "https://cdn/x.jpg",
    );
  });

  it("for request kind, shows seekingTraveler badge instead of price", async () => {
    await renderRSC(
      ListingCard({ ...baseProps, kind: "request", priceCents: null }),
    );
    expect(screen.getByText("seekingTraveler")).toBeInTheDocument();
    expect(screen.queryByText(/€\/kg/)).not.toBeInTheDocument();
  });

  it("for request kind, uses dateKgRequest message key", async () => {
    await renderRSC(
      ListingCard({ ...baseProps, kind: "request", priceCents: null }),
    );
    expect(screen.getByText("dateKgRequest")).toBeInTheDocument();
  });
});
