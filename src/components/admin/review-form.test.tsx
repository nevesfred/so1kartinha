import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { nextIntlClientMock } from "@/test/helpers";

const reviewMock = vi.fn();
vi.mock("@/app/(site)/admin/verifications/[id]/actions", () => ({
  reviewVerification: (...args: unknown[]) => reviewMock(...args),
}));
vi.mock("next-intl", () => nextIntlClientMock());

import { ReviewForm } from "./review-form";

describe("ReviewForm", () => {
  it("renders the notes textarea and approve/reject buttons", () => {
    render(<ReviewForm verificationId="v-1" />);
    expect(screen.getByLabelText(/notesLabelShort/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /approve/ })).toHaveValue(
      "approved",
    );
    expect(screen.getByRole("button", { name: /reject/ })).toHaveValue(
      "rejected",
    );
  });

  it("binds verificationId as the first argument when submitting", async () => {
    reviewMock.mockResolvedValueOnce({ error: null });
    const user = userEvent.setup();
    render(<ReviewForm verificationId="v-1" />);
    await user.click(screen.getByRole("button", { name: /approve/ }));
    await waitFor(() => {
      expect(reviewMock).toHaveBeenCalled();
    });
    expect(reviewMock.mock.calls[0][0]).toBe("v-1");
  });

  it("shows the action error", async () => {
    reviewMock.mockResolvedValueOnce({ error: "err.rejectionReason" });
    const user = userEvent.setup();
    render(<ReviewForm verificationId="v-1" />);
    await user.click(screen.getByRole("button", { name: /reject/ }));
    await waitFor(() => {
      expect(screen.getByText("err.rejectionReason")).toBeInTheDocument();
    });
  });
});
