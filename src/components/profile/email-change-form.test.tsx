import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const updateEmailMock = vi.fn();
vi.mock("@/app/(site)/profile/actions", () => ({
  updateEmail: (...args: unknown[]) => updateEmailMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { EmailChangeForm } from "./email-change-form";

describe("EmailChangeForm", () => {
  it("renders the current email read-only and a new email input", () => {
    render(<EmailChangeForm currentEmail="me@here.com" />);
    expect(screen.getByLabelText("current_email_label")).toHaveValue(
      "me@here.com",
    );
    expect(screen.getByLabelText("current_email_label")).toBeDisabled();
    expect(screen.getByLabelText("new_email_label")).toHaveAttribute(
      "type",
      "email",
    );
  });

  it("calls updateEmail with the form data on submit and shows ok message", async () => {
    updateEmailMock.mockResolvedValueOnce({ error: null, ok: true });
    const user = userEvent.setup();
    render(<EmailChangeForm currentEmail="me@here.com" />);

    await user.type(screen.getByLabelText("new_email_label"), "new@here.com");
    await user.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => {
      expect(updateEmailMock).toHaveBeenCalled();
    });
    const formData = updateEmailMock.mock.calls[0][1] as FormData;
    expect(formData.get("email")).toBe("new@here.com");

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("ok_message");
    });
  });

  it("renders the action error in an alert", async () => {
    updateEmailMock.mockResolvedValueOnce({ error: "Email taken" });
    const user = userEvent.setup();
    render(<EmailChangeForm currentEmail="me@here.com" />);
    await user.type(screen.getByLabelText("new_email_label"), "new@here.com");
    await user.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Email taken");
    });
  });
});
