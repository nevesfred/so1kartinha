import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildFormData,
  makeSupabaseMock,
  makeTranslator,
  RedirectError,
} from "@/test/helpers";

const supabaseMockState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseMockState.current.client)),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() => Promise.resolve(makeTranslator())),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new RedirectError(url);
  }),
}));

import { signIn, signUp, signOut, signInWithProvider } from "./actions";

beforeEach(() => {
  supabaseMockState.current = makeSupabaseMock();
});

describe("signIn", () => {
  it("rejects an invalid email", async () => {
    const result = await signIn(null, buildFormData({ email: "nope", password: "longpassword" }));
    expect(result?.error).toBe("invalid_email");
  });

  it("rejects a short password", async () => {
    const result = await signIn(null, buildFormData({ email: "a@b.com", password: "short" }));
    expect(result?.error).toBe("password_min_8");
  });

  it("returns invalid_credentials when Supabase rejects", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { signInResult: { error: { message: "bad" } } },
    });
    const result = await signIn(null, buildFormData({ email: "a@b.com", password: "longpassword" }));
    expect(result?.error).toBe("invalid_credentials");
    expect(supabaseMockState.current.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "a@b.com",
      password: "longpassword",
    });
  });

  it("redirects to / on success", async () => {
    await expect(
      signIn(null, buildFormData({ email: "a@b.com", password: "longpassword" })),
    ).rejects.toMatchObject({ url: "/" });
  });
});

describe("signUp", () => {
  it("rejects a name shorter than 2 chars", async () => {
    const result = await signUp(
      null,
      buildFormData({
        email: "a@b.com",
        password: "longpassword",
        displayName: "A",
      }),
    );
    expect(result?.error).toBe("name_too_short");
  });

  it("rejects a name longer than 60 chars", async () => {
    const result = await signUp(
      null,
      buildFormData({
        email: "a@b.com",
        password: "longpassword",
        displayName: "x".repeat(61),
      }),
    );
    expect(result?.error).toBe("name_too_long");
  });

  it("returns the supabase error message verbatim on failure", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: { signUpResult: { error: { message: "User already registered" } } },
    });
    const result = await signUp(
      null,
      buildFormData({
        email: "a@b.com",
        password: "longpassword",
        displayName: "Alice",
      }),
    );
    expect(result?.error).toBe("User already registered");
  });

  it("calls supabase.signUp with display_name in user_metadata and a callback URL", async () => {
    try {
      await signUp(
        null,
        buildFormData({
          email: "a@b.com",
          password: "longpassword",
          displayName: "Alice",
        }),
      );
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }
    expect(supabaseMockState.current.auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "a@b.com",
        password: "longpassword",
        options: expect.objectContaining({
          data: { display_name: "Alice" },
          emailRedirectTo: expect.stringMatching(/\/callback$/),
        }),
      }),
    );
  });

  it("redirects to /login?signup=success on success", async () => {
    await expect(
      signUp(
        null,
        buildFormData({
          email: "a@b.com",
          password: "longpassword",
          displayName: "Alice",
        }),
      ),
    ).rejects.toMatchObject({ url: "/login?signup=success" });
  });
});

describe("signOut", () => {
  it("calls supabase.auth.signOut and redirects to /", async () => {
    await expect(signOut()).rejects.toMatchObject({ url: "/" });
    expect(supabaseMockState.current.auth.signOut).toHaveBeenCalled();
  });
});

describe("signInWithProvider", () => {
  it("redirects to /login?error=auth when the provider is missing", async () => {
    await expect(signInWithProvider(buildFormData({}))).rejects.toMatchObject({
      url: "/login?error=auth",
    });
    expect(
      supabaseMockState.current.auth.signInWithOAuth,
    ).not.toHaveBeenCalled();
  });

  it("redirects to /login?error=auth when the provider is not allowed", async () => {
    await expect(
      signInWithProvider(buildFormData({ provider: "twitter" })),
    ).rejects.toMatchObject({ url: "/login?error=auth" });
    expect(
      supabaseMockState.current.auth.signInWithOAuth,
    ).not.toHaveBeenCalled();
  });

  it("redirects to the URL returned by Supabase on success", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: {
        signInWithOAuthResult: {
          data: { url: "https://accounts.google.test/oauth" },
          error: null,
        },
      },
    });
    await expect(
      signInWithProvider(buildFormData({ provider: "google" })),
    ).rejects.toMatchObject({ url: "https://accounts.google.test/oauth" });
    expect(
      supabaseMockState.current.auth.signInWithOAuth,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: "google",
        options: expect.objectContaining({
          redirectTo: expect.stringMatching(/\/callback$/),
        }),
      }),
    );
  });

  it("accepts facebook and apple providers", async () => {
    await expect(
      signInWithProvider(buildFormData({ provider: "facebook" })),
    ).rejects.toMatchObject({ url: "https://oauth.test/redirect" });
    expect(
      supabaseMockState.current.auth.signInWithOAuth,
    ).toHaveBeenCalledWith(expect.objectContaining({ provider: "facebook" }));

    supabaseMockState.current = makeSupabaseMock();
    await expect(
      signInWithProvider(buildFormData({ provider: "apple" })),
    ).rejects.toMatchObject({ url: "https://oauth.test/redirect" });
    expect(
      supabaseMockState.current.auth.signInWithOAuth,
    ).toHaveBeenCalledWith(expect.objectContaining({ provider: "apple" }));
  });

  it("redirects to /login?error=auth when Supabase returns an error", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: {
        signInWithOAuthResult: {
          data: null,
          error: { message: "provider disabled" },
        },
      },
    });
    await expect(
      signInWithProvider(buildFormData({ provider: "google" })),
    ).rejects.toMatchObject({ url: "/login?error=auth" });
  });

  it("redirects to /login?error=auth when Supabase returns no url", async () => {
    supabaseMockState.current = makeSupabaseMock({
      auth: {
        signInWithOAuthResult: { data: { url: null }, error: null },
      },
    });
    await expect(
      signInWithProvider(buildFormData({ provider: "google" })),
    ).rejects.toMatchObject({ url: "/login?error=auth" });
  });
});
