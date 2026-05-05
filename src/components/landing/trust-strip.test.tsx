import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const items = [
  { icon: "verified", label: "Identidade verificada" },
  { icon: "contact", label: "Contacto direto" },
  { icon: "photos", label: "Até 5 fotos" },
  { icon: "filters", label: "Filtros por rota e data" },
  { icon: "free", label: "Publicar é grátis" },
];

const trustTranslator = Object.assign((key: string) => key, {
  rich: (key: string) => key,
  raw: (key: string) => (key === "items" ? items : key),
  has: () => true,
});

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(trustTranslator)),
}));

import { TrustStrip } from "./trust-strip";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("TrustStrip", () => {
  it("renders all five chips with their labels", async () => {
    await renderRSC(TrustStrip());

    for (const item of items) {
      expect(screen.getByText(item.label)).toBeInTheDocument();
    }
  });

  it("is visible on mobile (root section has no `hidden` class)", async () => {
    const { container } = render(await TrustStrip());

    const section = container.querySelector("section");
    expect(section).not.toBeNull();
    expect(section!.className).not.toMatch(/(^|\s)hidden(\s|$)/);
  });

  it("uses an accessible aria-label from the translations", async () => {
    const { container } = render(await TrustStrip());
    const section = container.querySelector("section");
    expect(section?.getAttribute("aria-label")).toBe("title");
  });
});
