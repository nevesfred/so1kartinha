import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const submitMock = vi.fn();
vi.mock("@/app/(site)/profile/verification/actions", () => ({
  submitVerification: (...args: unknown[]) => submitMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { VerificationForm } from "./verification-form";

describe("VerificationForm", () => {
  it("renders document type select and file input", () => {
    render(<VerificationForm />);
    expect(screen.getByLabelText("document_label")).toHaveAttribute(
      "type",
      "file",
    );
    expect(screen.getByText("document_hint")).toBeInTheDocument();
  });

  it("displays the chosen file name in the hint", async () => {
    const user = userEvent.setup();
    render(<VerificationForm />);
    const file = new File([new Uint8Array(10)], "passport.pdf", {
      type: "application/pdf",
    });
    await user.upload(screen.getByLabelText("document_label"), file);
    expect(screen.getByText("passport.pdf")).toBeInTheDocument();
  });

  it("renders the action error", async () => {
    submitMock.mockResolvedValueOnce({ error: "file_too_large" });
    const { container } = render(<VerificationForm />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => {
      expect(screen.getByText("file_too_large")).toBeInTheDocument();
    });
  });
});
