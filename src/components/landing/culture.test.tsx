import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const items = [
  { title: "Feijão & milho", description: "First item desc" },
  { title: "Grogue & queijo", description: "Second item desc" },
  { title: "Mantenhas & prendas", description: "Third item desc" },
];

const paragraphs = ["Primeiro parágrafo.", "Segundo parágrafo."];

const cultureTranslator = Object.assign((key: string) => key, {
  rich: (key: string) => key,
  raw: (key: string) => {
    if (key === "items") return items;
    if (key === "paragraphs") return paragraphs;
    return key;
  },
  has: () => true,
});

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(cultureTranslator)),
}));

import { Culture } from "./culture";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("Culture", () => {
  it("renders eyebrow, title and both paragraphs", async () => {
    await renderRSC(Culture());

    expect(screen.getByText("eyebrow")).toBeInTheDocument();
    expect(screen.getByText("title")).toBeInTheDocument();
    expect(screen.getByText("Primeiro parágrafo.")).toBeInTheDocument();
    expect(screen.getByText("Segundo parágrafo.")).toBeInTheDocument();
  });

  it("renders the diaspora stat", async () => {
    await renderRSC(Culture());

    expect(screen.getByText("diasporaStat.value")).toBeInTheDocument();
    expect(screen.getByText("diasporaStat.label")).toBeInTheDocument();
  });

  it("renders all three encomenda items with title and description", async () => {
    await renderRSC(Culture());

    for (const item of items) {
      expect(screen.getByText(item.title)).toBeInTheDocument();
      expect(screen.getByText(item.description)).toBeInTheDocument();
    }
  });
});
