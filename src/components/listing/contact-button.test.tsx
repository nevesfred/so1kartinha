import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { makeTranslator } from "@/test/helpers";

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

import { ContactButton } from "./contact-button";

async function renderRSC(node: Promise<React.ReactElement>) {
  render(await node);
}

describe("ContactButton href building", () => {
  it("strips non-digits for whatsapp", async () => {
    await renderRSC(
      ContactButton({ method: "whatsapp", value: "+351 911 222 333" }),
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "https://wa.me/351911222333",
    );
  });

  it("uses mailto: for email", async () => {
    await renderRSC(ContactButton({ method: "email", value: "a@b.com" }));
    expect(screen.getByRole("link")).toHaveAttribute("href", "mailto:a@b.com");
  });

  it("strips leading @ for instagram", async () => {
    await renderRSC(ContactButton({ method: "instagram", value: "@alice" }));
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "https://instagram.com/alice",
    );
  });

  it("uses tel: and removes spaces for phone", async () => {
    await renderRSC(
      ContactButton({ method: "phone", value: "+351 911 222 333" }),
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "tel:+351911222333",
    );
  });

  it("passes through a full URL for facebook", async () => {
    await renderRSC(
      ContactButton({
        method: "facebook",
        value: "https://m.me/john.doe",
      }),
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "https://m.me/john.doe",
    );
  });

  it("prepends facebook.com for a bare handle", async () => {
    await renderRSC(ContactButton({ method: "facebook", value: "john.doe" }));
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "https://www.facebook.com/john.doe",
    );
  });

  it("strips facebook.com/ prefix and rebuilds canonical url", async () => {
    await renderRSC(
      ContactButton({ method: "facebook", value: "facebook.com/john.doe" }),
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "https://www.facebook.com/john.doe",
    );
  });

  it("renders short label in compact size", async () => {
    await renderRSC(
      ContactButton({ method: "whatsapp", value: "+1", size: "compact" }),
    );
    expect(screen.getByText("shortLabels.whatsapp")).toBeInTheDocument();
  });

  it("renders full label by default", async () => {
    await renderRSC(ContactButton({ method: "whatsapp", value: "+1" }));
    expect(screen.getByText("labels.whatsapp")).toBeInTheDocument();
  });

  it("opens links in a new tab with rel noopener", async () => {
    await renderRSC(ContactButton({ method: "email", value: "a@b.com" }));
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
