import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const updatePasswordMock = vi.fn();
vi.mock("@/app/(site)/profile/actions", () => ({
  updatePassword: (...args: unknown[]) => updatePasswordMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { PasswordChangeForm } from "./password-change-form";

describe("PasswordChangeForm", () => {
  it("renders all three password inputs", () => {
    render(<PasswordChangeForm />);
    expect(screen.getByLabelText("current_password_label")).toHaveAttribute(
      "type",
      "password",
    );
    expect(screen.getByLabelText("new_password_label")).toHaveAttribute(
      "minlength",
      "8",
    );
    expect(screen.getByLabelText("confirm_password_label")).toBeInTheDocument();
  });

  it("shows error message when action fails", async () => {
    updatePasswordMock.mockResolvedValueOnce({
      error: "current_password_incorrect",
    });
    const user = userEvent.setup();
    render(<PasswordChangeForm />);
    await user.type(screen.getByLabelText("current_password_label"), "old");
    await user.type(screen.getByLabelText("new_password_label"), "longpassword");
    await user.type(
      screen.getByLabelText("confirm_password_label"),
      "longpassword",
    );
    await user.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "current_password_incorrect",
      );
    });
  });

  it("resets the form after a successful change", async () => {
    updatePasswordMock.mockResolvedValueOnce({ error: null, ok: true });
    const user = userEvent.setup();
    render(<PasswordChangeForm />);
    const current = screen.getByLabelText(
      "current_password_label",
    ) as HTMLInputElement;
    const next = screen.getByLabelText(
      "new_password_label",
    ) as HTMLInputElement;
    const confirm = screen.getByLabelText(
      "confirm_password_label",
    ) as HTMLInputElement;

    await user.type(current, "oldpassword");
    await user.type(next, "newpassword");
    await user.type(confirm, "newpassword");
    await user.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("ok_message");
    });
    expect(current.value).toBe("");
    expect(next.value).toBe("");
    expect(confirm.value).toBe("");
  });
});
