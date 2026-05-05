import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildFormData,
  makeSupabaseMock,
  makeTranslator,
} from "@/test/helpers";

const supabaseState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};
const adminState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};
const requireUserMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseState.current.client)),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => adminState.current.client),
}));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(() => requireUserMock()),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { updateProfile, updateEmail, updatePassword } from "./actions";
import { revalidatePath } from "next/cache";

beforeEach(() => {
  supabaseState.current = makeSupabaseMock({
    from: { profiles: { update: { data: null, error: null } } },
  });
  adminState.current = makeSupabaseMock({
    storage: { uploadResult: { error: null } },
  });
  requireUserMock.mockReset();
  requireUserMock.mockResolvedValue({ id: "u1", email: "a@b.com" });
});

function pngFile(name = "a.png", size = 1000) {
  return new File([new Uint8Array(size)], name, { type: "image/png" });
}

describe("updateProfile", () => {
  it("rejects display_name shorter than 2 chars", async () => {
    const result = await updateProfile(
      null,
      buildFormData({ display_name: "A" }),
    );
    expect(result?.error).toBe("name_min_2");
  });

  it("rejects display_name longer than 60 chars", async () => {
    const result = await updateProfile(
      null,
      buildFormData({ display_name: "x".repeat(61) }),
    );
    expect(result?.error).toBe("name_max_60");
  });

  it("requires both contact method and value when one is provided", async () => {
    const result = await updateProfile(
      null,
      buildFormData({
        display_name: "Alice",
        default_contact_method: "whatsapp",
        default_contact_value: "",
      }),
    );
    expect(result?.error).toBe("contact_pair_required");
  });

  it("rejects invalid avatar mime type", async () => {
    const fd = buildFormData({
      display_name: "Alice",
      avatar: new File([new Uint8Array(10)], "x.gif", { type: "image/gif" }),
    });
    const result = await updateProfile(null, fd);
    expect(result?.error).toBe("invalid_image_format");
  });

  it("rejects avatar bigger than 5MB", async () => {
    const big = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      "x.png",
      { type: "image/png" },
    );
    const fd = buildFormData({ display_name: "Alice", avatar: big });
    const result = await updateProfile(null, fd);
    expect(result?.error).toBe("image_too_large");
  });

  it("uploads avatar via admin client and persists profile fields", async () => {
    const fd = buildFormData({
      display_name: "Alice",
      bio: "  hello world  ",
      default_contact_method: "whatsapp",
      default_contact_value: "+351911",
      avatar: pngFile(),
    });
    const result = await updateProfile(null, fd);
    expect(result).toEqual({ error: null, ok: true });

    const adminStorageBucket = adminState.current.storage.from;
    expect(adminStorageBucket).toHaveBeenCalledWith("listing-photos");

    const insertedUpdate = supabaseState.current.fromCalls.find(
      (c) => c.table === "profiles" && c.method === "update",
    );
    expect(insertedUpdate?.args[0]).toMatchObject({
      display_name: "Alice",
      bio: "hello world",
      default_contact_method: "whatsapp",
      default_contact_value: "+351911",
      avatar_url: expect.stringContaining("https://"),
    });
    expect(insertedUpdate?.args[0]).not.toHaveProperty("phone");
    expect(revalidatePath).toHaveBeenCalledWith("/profile");
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("returns avatar_upload_error when storage upload fails", async () => {
    adminState.current = makeSupabaseMock({
      storage: { uploadResult: { error: { message: "boom" } } },
    });
    const fd = buildFormData({ display_name: "Alice", avatar: pngFile() });
    const result = await updateProfile(null, fd);
    expect(result?.error).toBe("avatar_upload_error");
  });

  it("returns profile_save_error on update failure", async () => {
    supabaseState.current = makeSupabaseMock({
      from: {
        profiles: { update: { data: null, error: { message: "rls" } } },
      },
    });
    const fd = buildFormData({ display_name: "Alice" });
    const result = await updateProfile(null, fd);
    expect(result?.error).toBe("profile_save_error");
  });

  it("trims optional fields to null when empty", async () => {
    const fd = buildFormData({ display_name: "Alice", bio: "   " });
    const result = await updateProfile(null, fd);
    expect(result?.ok).toBe(true);
    const update = supabaseState.current.fromCalls.find(
      (c) => c.table === "profiles" && c.method === "update",
    );
    expect(update?.args[0]).toMatchObject({ bio: null });
  });
});

describe("updateEmail", () => {
  it("rejects invalid email", async () => {
    const result = await updateEmail(null, buildFormData({ email: "nope" }));
    expect(result?.error).toBe("invalid_email");
  });

  it("calls supabase updateUser with redirect URL and returns ok", async () => {
    const result = await updateEmail(
      null,
      buildFormData({ email: "new@b.com" }),
    );
    expect(result).toEqual({ error: null, ok: true });
    expect(supabaseState.current.auth.updateUser).toHaveBeenCalledWith(
      { email: "new@b.com" },
      { emailRedirectTo: expect.stringMatching(/\/callback$/) },
    );
  });

  it("propagates supabase error message", async () => {
    supabaseState.current = makeSupabaseMock({
      auth: { updateUserResult: { error: { message: "Email taken" } } },
    });
    const result = await updateEmail(
      null,
      buildFormData({ email: "new@b.com" }),
    );
    expect(result?.error).toBe("Email taken");
  });
});

describe("updatePassword", () => {
  it("rejects when new password is shorter than 8 chars", async () => {
    const result = await updatePassword(
      null,
      buildFormData({
        current_password: "old",
        new_password: "short",
        confirm_password: "short",
      }),
    );
    expect(result?.error).toBe("new_password_min_8");
  });

  it("rejects when new and confirm don't match", async () => {
    const result = await updatePassword(
      null,
      buildFormData({
        current_password: "old",
        new_password: "longpassword",
        confirm_password: "different1",
      }),
    );
    expect(result?.error).toBe("passwords_dont_match");
  });

  it("returns no_email_associated when user has no email", async () => {
    requireUserMock.mockResolvedValueOnce({ id: "u1", email: null });
    const result = await updatePassword(
      null,
      buildFormData({
        current_password: "old",
        new_password: "longpassword",
        confirm_password: "longpassword",
      }),
    );
    expect(result?.error).toBe("no_email_associated");
  });

  it("returns current_password_incorrect when re-auth fails", async () => {
    supabaseState.current = makeSupabaseMock({
      auth: { signInResult: { error: { message: "bad" } } },
    });
    const result = await updatePassword(
      null,
      buildFormData({
        current_password: "wrong",
        new_password: "longpassword",
        confirm_password: "longpassword",
      }),
    );
    expect(result?.error).toBe("current_password_incorrect");
  });

  it("updates password and returns ok", async () => {
    const result = await updatePassword(
      null,
      buildFormData({
        current_password: "oldpassword",
        new_password: "longpassword",
        confirm_password: "longpassword",
      }),
    );
    expect(result).toEqual({ error: null, ok: true });
    expect(supabaseState.current.auth.updateUser).toHaveBeenCalledWith({
      password: "longpassword",
    });
  });
});
