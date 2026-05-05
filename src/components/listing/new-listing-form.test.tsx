import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { nextIntlClientMock } from "@/test/helpers";

const createListingMock = vi.fn();
vi.mock("@/app/(site)/listings/new/actions", () => ({
  createListing: (...args: unknown[]) => createListingMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { NewListingForm } from "./new-listing-form";

describe("NewListingForm", () => {
  it("renders all required route, luggage, contact and photo fields", () => {
    render(<NewListingForm />);
    expect(screen.getByLabelText("origin")).toBeRequired();
    expect(screen.getByLabelText("destination")).toBeRequired();
    expect(screen.getByLabelText("departureDate")).toBeRequired();
    expect(screen.getByLabelText("availableKg")).toBeRequired();
    expect(screen.getByLabelText("priceEur")).toBeRequired();
    expect(screen.getByLabelText("identifier")).toBeRequired();
  });

  it("constrains kg between 0.5 and 50", () => {
    render(<NewListingForm />);
    const kg = screen.getByLabelText("availableKg") as HTMLInputElement;
    expect(kg.min).toBe("0.5");
    expect(kg.max).toBe("50");
  });

  it("renders the action error in alert role", async () => {
    createListingMock.mockResolvedValueOnce({ error: "err.kgInvalid" });
    const { container } = render(<NewListingForm />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => {
      expect(screen.getByText("err.kgInvalid")).toBeInTheDocument();
    });
  });

  it("pre-fills contact method and value from profile defaults", () => {
    render(
      <NewListingForm
        defaultContactMethod="instagram"
        defaultContactValue="@alice"
      />,
    );
    const valueInput = document.querySelector(
      'input[name="contact_value"]',
    ) as HTMLInputElement;
    expect(valueInput.value).toBe("@alice");
  });

  it("pre-fills phone-like contact with dial code already split", () => {
    render(
      <NewListingForm
        defaultContactMethod="whatsapp"
        defaultContactValue="+351 912345678"
      />,
    );
    const hidden = document.querySelector(
      'input[name="contact_value"][type="hidden"]',
    ) as HTMLInputElement;
    expect(hidden.value).toBe("+351 912345678");
  });

  it("disables the submit button while pending", async () => {
    let resolve!: (v: unknown) => void;
    createListingMock.mockReturnValueOnce(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { container } = render(<NewListingForm />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "publishing" })).toBeDisabled();
    });
    resolve({ error: null });
  });

  it("defaults to offer kind with hidden input and price field visible", () => {
    render(<NewListingForm />);
    const kindHidden = document.querySelector(
      'input[name="kind"]',
    ) as HTMLInputElement;
    expect(kindHidden.value).toBe("offer");
    expect(screen.getByLabelText("availableKg")).toBeInTheDocument();
    expect(screen.queryByLabelText("priceEur")).toBeInTheDocument();
  });

  it("switches to request kind, hides price field, and uses neededKg label", () => {
    render(<NewListingForm />);
    fireEvent.click(screen.getByRole("radio", { name: /kind\.request/i }));

    const kindHidden = document.querySelector(
      'input[name="kind"]',
    ) as HTMLInputElement;
    expect(kindHidden.value).toBe("request");
    expect(screen.queryByLabelText("priceEur")).not.toBeInTheDocument();
    expect(screen.getByLabelText("neededKg")).toBeInTheDocument();
  });

  it("for offer kind, shows only a single departure date input", () => {
    render(<NewListingForm />);
    expect(
      document.querySelector('input[type="hidden"][name="departure_date"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('input[type="hidden"][name="departure_date_to"]'),
    ).not.toBeInTheDocument();
  });

  it("for request kind, shows from + to date pickers", () => {
    render(<NewListingForm />);
    fireEvent.click(screen.getByRole("radio", { name: /kind\.request/i }));
    expect(
      document.querySelector('input[type="hidden"][name="departure_date"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('input[type="hidden"][name="departure_date_to"]'),
    ).toBeInTheDocument();
    expect(screen.getByText("departureDateFrom")).toBeInTheDocument();
    expect(screen.getByText("departureDateTo")).toBeInTheDocument();
  });
});
