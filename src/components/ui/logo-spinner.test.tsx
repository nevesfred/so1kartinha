import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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

import { LogoSpinner } from "./logo-spinner";

describe("LogoSpinner", () => {
  it("renders the logo-complete image with the spin animation", () => {
    render(<LogoSpinner />);
    const img = screen.getByRole("status").querySelector("img");
    expect(img).not.toBeNull();
    expect(img!.getAttribute("src")).toContain("logo-complete.png");
    expect(img!.className).toContain("animate-spin-slow");
  });

  it("renders sr-only label when provided", () => {
    render(<LogoSpinner label="A carregar" />);
    expect(screen.getByText("A carregar")).toHaveClass("sr-only");
  });

  it("does not render label element when label prop omitted", () => {
    const { container } = render(<LogoSpinner />);
    expect(container.querySelector(".sr-only")).toBeNull();
  });
});
