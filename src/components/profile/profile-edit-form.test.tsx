import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const updateProfileMock = vi.fn();
vi.mock("@/app/(site)/profile/actions", () => ({
  updateProfile: (...args: unknown[]) => updateProfileMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { ProfileEditForm } from "./profile-edit-form";

const baseProps = {
  displayName: "Alice",
  avatarUrl: null,
  bio: null,
  defaultContactMethod: null,
  defaultContactValue: null,
} as const;

beforeEach(() => {
  if (typeof URL.createObjectURL === "undefined") {
    Object.defineProperty(URL, "createObjectURL", {
      value: vi.fn(() => "blob:preview"),
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: vi.fn(),
      configurable: true,
    });
  }
});

describe("ProfileEditForm", () => {
  it("pre-fills inputs from props", () => {
    render(
      <ProfileEditForm
        {...baseProps}
        bio="hi"
        defaultContactValue="@alice"
      />,
    );
    expect(screen.getByLabelText("name_label")).toHaveValue("Alice");
    expect(screen.getByLabelText("bio_label optional")).toHaveValue("hi");
  });

  it("renders phone input with dial code when method is whatsapp", () => {
    render(
      <ProfileEditForm
        {...baseProps}
        defaultContactMethod="whatsapp"
        defaultContactValue="+351 912345678"
      />,
    );
    expect(screen.getByLabelText("dialCode")).toBeInTheDocument();
    const hidden = document.querySelector(
      'input[name="default_contact_value"]',
    ) as HTMLInputElement;
    expect(hidden.value).toBe("+351 912345678");
  });

  it("renders plain text input when method is not phone-like", () => {
    render(
      <ProfileEditForm
        {...baseProps}
        defaultContactMethod="instagram"
        defaultContactValue="@alice"
      />,
    );
    expect(screen.queryByLabelText("dialCode")).toBeNull();
    expect(
      document.querySelector('input[name="default_contact_value"]'),
    ).toHaveValue("@alice");
  });

  it("falls back to '?' initials when no display name", () => {
    render(<ProfileEditForm {...baseProps} displayName={null} />);
    expect(screen.getByText("?")).toBeInTheDocument();
  });

  it("shows the action error message", async () => {
    updateProfileMock.mockResolvedValueOnce({ error: "name_min_2" });
    const user = userEvent.setup();
    render(<ProfileEditForm {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "save" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("name_min_2");
    });
  });

  it("shows the saved confirmation when ok", async () => {
    updateProfileMock.mockResolvedValueOnce({ error: null, ok: true });
    const user = userEvent.setup();
    render(<ProfileEditForm {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "save" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("saved_ok");
    });
  });

  it("renders preview state and removal button after picking a file", async () => {
    const user = userEvent.setup();
    render(<ProfileEditForm {...baseProps} />);
    const fileInput = document.querySelector(
      'input[name="avatar"]',
    ) as HTMLInputElement;
    const file = new File([new Uint8Array(10)], "a.png", { type: "image/png" });
    await user.upload(fileInput, file);
    expect(screen.getByText("remove_selection")).toBeInTheDocument();
  });
});
