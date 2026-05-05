import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const setLocaleMock = vi.fn();
vi.mock("@/app/actions-i18n", () => ({
  setLocale: (...args: unknown[]) => setLocaleMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { LanguageToggle } from "./language-toggle";

describe("LanguageToggle", () => {
  it("renders the current locale code (PT)", () => {
    render(<LanguageToggle />);
    expect(screen.getByText("PT")).toBeInTheDocument();
  });

  it("opens the menu and dispatches setLocale('en') when English is picked", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle />);
    await user.click(screen.getByRole("button", { name: "language" }));
    await user.click(await screen.findByText("english"));
    await waitFor(() => {
      expect(setLocaleMock).toHaveBeenCalledWith("en");
    });
  });

  it("dispatches setLocale('pt-PT') when Portuguese is picked", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle />);
    await user.click(screen.getByRole("button", { name: "language" }));
    await user.click(await screen.findByText("portuguese"));
    await waitFor(() => {
      expect(setLocaleMock).toHaveBeenCalledWith("pt-PT");
    });
  });
});
