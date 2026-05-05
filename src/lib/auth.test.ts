import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeSupabaseMock, RedirectError } from "@/test/helpers";

const supabaseMockState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseMockState.current.client)),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new RedirectError(url);
  }),
}));

import { getUser, getProfile, requireUser, requireAdmin } from "./auth";

beforeEach(() => {
  supabaseMockState.current = makeSupabaseMock();
});

describe("getUser", () => {
  it("returns the authenticated user", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { user: { id: "u1", email: "a@b.com" } },
    });
    const user = await getUser();
    expect(user).toEqual({ id: "u1", email: "a@b.com" });
  });

  it("returns null when no session", async () => {
    supabaseMockState.current = makeSupabaseMock({ auth: { user: null } });
    expect(await getUser()).toBeNull();
  });
});

describe("getProfile", () => {
  it("returns null when not authenticated", async () => {
    supabaseMockState.current = makeSupabaseMock({ auth: { user: null } });
    expect(await getProfile()).toBeNull();
  });

  it("loads the profile row for the authenticated user", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      from: {
        profiles: {
          select: { data: { id: "u1", display_name: "Alice" }, error: null },
        },
      },
    });
    const profile = await getProfile();
    expect(profile).toEqual({ id: "u1", display_name: "Alice" });
    expect(supabaseMockState.current.fromMock).toHaveBeenCalledWith("profiles");
  });
});

describe("requireUser", () => {
  it("returns the user when present", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
    });
    const user = await requireUser();
    expect(user).toEqual({ id: "u1" });
  });

  it("redirects to /login when no user", async () => {
    supabaseMockState.current = makeSupabaseMock({ auth: { user: null } });
    await expect(requireUser()).rejects.toBeInstanceOf(RedirectError);
    await expect(requireUser()).rejects.toMatchObject({ url: "/login" });
  });
});

describe("requireAdmin", () => {
  it("returns the profile when is_admin is true", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      from: {
        profiles: { select: { data: { id: "u1", is_admin: true }, error: null } },
      },
    });
    const profile = await requireAdmin();
    expect(profile).toMatchObject({ is_admin: true });
  });

  it("redirects to / when not admin", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      from: {
        profiles: { select: { data: { id: "u1", is_admin: false }, error: null } },
      },
    });
    await expect(requireAdmin()).rejects.toMatchObject({ url: "/" });
  });

  it("redirects to / when no profile", async () => {
    supabaseMockState.current = makeSupabaseMock({ auth: { user: null } });
    await expect(requireAdmin()).rejects.toMatchObject({ url: "/" });
  });
});
