import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator, makeSupabaseMock } from "@/test/helpers";

const sampleCards = [
  { route: "Lisboa → Paris", details: "15 jun · 8 kg", price: "4,00 €/kg" },
  { route: "Porto → Londres", details: "22 jun · 5 kg", price: "5,00 €/kg" },
  { route: "Faro → Berlim", details: "30 jun · 12 kg", price: "3,50 €/kg" },
];

const heroTranslator = Object.assign((key: string) => key, {
  rich: (key: string) => key,
  raw: (key: string) => (key === "sample_cards" ? sampleCards : key),
  has: () => true,
});

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn((ns: string) =>
    Promise.resolve(ns === "Hero" ? heroTranslator : makeTranslator()),
  ),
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

const supabaseMockRef: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseMockRef.current.client)),
}));

import { Hero } from "./hero";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("Hero", () => {
  it("renders real listings as links when there are active listings", async () => {
    supabaseMockRef.current = makeSupabaseMock({
      from: {
        listings: {
          select: {
            data: [
              {
                id: "L1",
                origin_city: "Lisboa",
                destination_city: "Paris",
                departure_date: "2026-06-15",
                available_kg: 8,
                price_cents: 400,
              },
              {
                id: "L2",
                origin_city: "Porto",
                destination_city: "Madrid",
                departure_date: "2026-07-01",
                available_kg: 5,
                price_cents: 550,
              },
            ],
            error: null,
          },
        },
      },
    });

    await renderRSC(Hero());

    expect(screen.getByText("Lisboa → Paris")).toBeInTheDocument();
    expect(screen.getByText("Porto → Madrid")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Lisboa → Paris/ }),
    ).toHaveAttribute("href", "/listings/L1");
    expect(
      screen.getByRole("link", { name: /Porto → Madrid/ }),
    ).toHaveAttribute("href", "/listings/L2");
    expect(screen.getByText(/4,00\s*€\/kg/)).toBeInTheDocument();

    expect(screen.queryByText("Faro → Berlim")).not.toBeInTheDocument();
  });

  it("falls back to sample cards (non-clickable) when there are no listings", async () => {
    supabaseMockRef.current = makeSupabaseMock({
      from: { listings: { select: { data: [], error: null } } },
    });

    await renderRSC(Hero());

    expect(screen.getByText("Lisboa → Paris")).toBeInTheDocument();
    expect(screen.getByText("Porto → Londres")).toBeInTheDocument();
    expect(screen.getByText("Faro → Berlim")).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /Lisboa → Paris/ }),
    ).not.toBeInTheDocument();
  });

  it("renders the logo-complete centerpiece with the brand alt", async () => {
    supabaseMockRef.current = makeSupabaseMock({
      from: { listings: { select: { data: [], error: null } } },
    });

    await renderRSC(Hero());

    const logo = screen.getByAltText("logo_alt");
    expect(logo.getAttribute("src")).toContain("logo-complete.png");
    expect(logo.className).toContain("animate-float-slow");
  });

  it("filters listings by status=active, kind=offer and future departure date", async () => {
    supabaseMockRef.current = makeSupabaseMock({
      from: { listings: { select: { data: [], error: null } } },
    });

    await renderRSC(Hero());

    const calls = supabaseMockRef.current.fromCalls;
    const eqCalls = calls.filter((c) => c.method === "eq");
    const gte = calls.find((c) => c.method === "gte");
    const limit = calls.find((c) => c.method === "limit");

    expect(eqCalls).toContainEqual(
      expect.objectContaining({ args: ["status", "active"] }),
    );
    expect(eqCalls).toContainEqual(
      expect.objectContaining({ args: ["kind", "offer"] }),
    );
    expect(gte?.args[0]).toBe("departure_date");
    expect(limit).toMatchObject({ args: [3] });
  });
});
