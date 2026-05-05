import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildFormData,
  makeSupabaseMock,
  makeTranslator,
  RedirectError,
} from "@/test/helpers";

const supabaseState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseState.current.client)),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new RedirectError(url);
  }),
}));

import { reviewVerification } from "./actions";

beforeEach(() => {
  supabaseState.current = makeSupabaseMock({
    auth: { user: { id: "admin-1" } },
    from: {
      profiles: {
        select: { data: { is_admin: true }, error: null },
      },
      verifications: {
        update: { data: null, error: null },
      },
    },
  });
});

describe("reviewVerification", () => {
  it("rejects unauthenticated callers", async () => {
    supabaseState.current = makeSupabaseMock({ auth: { user: null } });
    const result = await reviewVerification(
      "v1",
      null,
      buildFormData({ decision: "approved" }),
    );
    expect(result?.error).toBe("err.sessionExpired");
  });

  it("rejects non-admin callers", async () => {
    supabaseState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      from: {
        profiles: { select: { data: { is_admin: false }, error: null } },
      },
    });
    const result = await reviewVerification(
      "v1",
      null,
      buildFormData({ decision: "approved" }),
    );
    expect(result?.error).toBe("err.noPermission");
  });

  it("requires notes (>= 3 chars) when rejecting", async () => {
    const result = await reviewVerification(
      "v1",
      null,
      buildFormData({ decision: "rejected", notes: "ab" }),
    );
    expect(result?.error).toBe("err.rejectionReason");
  });

  it("approves and updates the verification row", async () => {
    await expect(
      reviewVerification("v1", null, buildFormData({ decision: "approved" })),
    ).rejects.toMatchObject({ url: "/admin/verifications" });

    const update = supabaseState.current.fromCalls.find(
      (c) => c.table === "verifications" && c.method === "update",
    );
    expect(update?.args[0]).toMatchObject({
      status: "approved",
      reviewer_notes: null,
      reviewed_by: "admin-1",
      reviewed_at: expect.any(String),
    });
  });

  it("rejects with notes and stores them trimmed", async () => {
    try {
      await reviewVerification(
        "v1",
        null,
        buildFormData({ decision: "rejected", notes: "  document blurry  " }),
      );
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }
    const update = supabaseState.current.fromCalls.find(
      (c) => c.table === "verifications" && c.method === "update",
    );
    expect(update?.args[0]).toMatchObject({
      status: "rejected",
      reviewer_notes: "document blurry",
    });
  });

  it("propagates DB error", async () => {
    supabaseState.current = makeSupabaseMock({
      auth: { user: { id: "admin-1" } },
      from: {
        profiles: { select: { data: { is_admin: true }, error: null } },
        verifications: {
          update: { data: null, error: { message: "rls denied" } },
        },
      },
    });
    const result = await reviewVerification(
      "v1",
      null,
      buildFormData({ decision: "approved" }),
    );
    expect(result?.error).toBe("rls denied");
  });
});
