import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator, nextIntlClientMock } from "@/test/helpers";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { ListingFilters } from "./listing-filters";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("ListingFilters", () => {
  it("does not render a clear link when there are no values", async () => {
    await renderRSC(ListingFilters({ values: {} }));
    expect(screen.queryByText("clear")).not.toBeInTheDocument();
  });

  it("renders a clear link when at least one filter is set", async () => {
    await renderRSC(
      ListingFilters({ values: { origin: "Lisboa" } }),
    );
    const clear = screen.getByRole("link");
    expect(clear).toHaveAttribute("href", "/home");
  });

  it("pre-fills inputs with the provided values", async () => {
    const { container } = render(
      await ListingFilters({
        values: {
          origin: "Lisboa",
          destination: "Paris",
          from: "2026-06-01",
          to: "2026-06-30",
          kg: "5",
        },
      }),
    );
    expect(screen.getByLabelText("origin")).toHaveValue("Lisboa");
    expect(screen.getByLabelText("destination")).toHaveValue("Paris");
    expect(screen.getByLabelText("minKg")).toHaveValue(5);
    expect(container.querySelector('input[name="from"]')).toHaveValue(
      "2026-06-01",
    );
    expect(container.querySelector('input[name="to"]')).toHaveValue(
      "2026-06-30",
    );
  });

  it("submits to /home", async () => {
    const { container } = render(await ListingFilters({ values: {} }));
    expect(container.querySelector("form")).toHaveAttribute("action", "/home");
  });
});
