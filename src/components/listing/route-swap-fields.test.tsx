import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { nextIntlClientMock } from "@/test/helpers";

vi.mock("next-intl", () => nextIntlClientMock());
vi.mock("@/lib/photon", () => ({
  searchCities: vi.fn(() => Promise.resolve([])),
}));

import { RouteSwapFields } from "./route-swap-fields";

const baseProps = {
  swapLabel: "swap-them",
  origin: {
    id: "o",
    name: "origin",
    label: "Origem",
    placeholder: "from",
  },
  destination: {
    id: "d",
    name: "destination",
    label: "Destino",
    placeholder: "to",
  },
};

describe("RouteSwapFields", () => {
  it("renders origin and destination with their default values", () => {
    render(
      <RouteSwapFields
        {...baseProps}
        origin={{ ...baseProps.origin, defaultValue: "Lisboa" }}
        destination={{ ...baseProps.destination, defaultValue: "Madrid" }}
      />,
    );
    expect(screen.getByLabelText("Origem")).toHaveValue("Lisboa");
    expect(screen.getByLabelText("Destino")).toHaveValue("Madrid");
  });

  it("swaps origin and destination values when the swap button is clicked", () => {
    render(
      <RouteSwapFields
        {...baseProps}
        origin={{ ...baseProps.origin, defaultValue: "Lisboa" }}
        destination={{ ...baseProps.destination, defaultValue: "Madrid" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "swap-them" }));
    expect(screen.getByLabelText("Origem")).toHaveValue("Madrid");
    expect(screen.getByLabelText("Destino")).toHaveValue("Lisboa");
  });

  it("swaps after the user types into one of the fields", () => {
    render(<RouteSwapFields {...baseProps} />);
    const origin = screen.getByLabelText("Origem") as HTMLInputElement;
    const destination = screen.getByLabelText("Destino") as HTMLInputElement;
    fireEvent.change(origin, { target: { value: "Porto" } });
    fireEvent.change(destination, { target: { value: "Paris" } });
    fireEvent.click(screen.getByRole("button", { name: "swap-them" }));
    expect(origin).toHaveValue("Paris");
    expect(destination).toHaveValue("Porto");
  });

  it("disables the swap button when disabled is set", () => {
    render(<RouteSwapFields {...baseProps} disabled />);
    expect(screen.getByRole("button", { name: "swap-them" })).toBeDisabled();
  });

  it("propagates required to both inputs", () => {
    render(
      <RouteSwapFields
        {...baseProps}
        origin={{ ...baseProps.origin, required: true }}
        destination={{ ...baseProps.destination, required: true }}
      />,
    );
    expect(screen.getByLabelText("Origem")).toBeRequired();
    expect(screen.getByLabelText("Destino")).toBeRequired();
  });
});
