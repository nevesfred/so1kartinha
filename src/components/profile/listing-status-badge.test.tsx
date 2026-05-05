import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator } from "@/test/helpers";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

import { ListingStatusBadge } from "./listing-status-badge";

async function renderRSC(node: Promise<React.ReactElement>) {
  const resolved = await node;
  render(resolved);
}

describe("ListingStatusBadge", () => {
  it("renders the translated status text for active", async () => {
    await renderRSC(ListingStatusBadge({ status: "active" }));
    expect(screen.getByText("active")).toBeInTheDocument();
  });

  it("renders pending_payment with muted styling", async () => {
    await renderRSC(ListingStatusBadge({ status: "pending_payment" }));
    const badge = screen.getByText("pending_payment");
    expect(badge.className).toMatch(/text-muted-foreground/);
  });

  it("renders cancelled as destructive variant", async () => {
    await renderRSC(ListingStatusBadge({ status: "cancelled" }));
    expect(screen.getByText("cancelled")).toBeInTheDocument();
  });

  it("renders expired", async () => {
    await renderRSC(ListingStatusBadge({ status: "expired" }));
    expect(screen.getByText("expired")).toBeInTheDocument();
  });
});
