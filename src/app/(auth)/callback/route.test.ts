import { describe, it, expect, vi, beforeEach } from "vitest";
import { makeSupabaseMock } from "@/test/helpers";

const supabaseState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseState.current.client)),
}));

vi.mock("next/server", () => ({
  NextResponse: {
    redirect: vi.fn((url: string | URL) => ({ redirectedTo: String(url) })),
  },
}));

import { GET } from "./route";
import { NextResponse } from "next/server";

type FakeReq = { url: string };
const req = (url: string): FakeReq => ({ url });

beforeEach(() => {
  supabaseState.current = makeSupabaseMock();
  // exchangeCodeForSession is not in makeSupabaseMock — patch on demand
  (
    supabaseState.current.client.auth as unknown as {
      exchangeCodeForSession: ReturnType<typeof vi.fn>;
    }
  ).exchangeCodeForSession = vi.fn(() => Promise.resolve({ error: null }));
});

describe("auth callback — safeNext", () => {
  it("rejects protocol-relative redirect (//evil.com)", async () => {
    await GET(
      req(
        "http://app.test/callback?code=ok&next=%2F%2Fevil.com%2Fsteal",
      ) as unknown as Parameters<typeof GET>[0],
    );
    expect(NextResponse.redirect).toHaveBeenLastCalledWith("http://app.test/");
  });

  it("rejects backslash-relative redirect (/\\evil.com)", async () => {
    await GET(
      req(
        "http://app.test/callback?code=ok&next=%2F%5Cevil.com",
      ) as unknown as Parameters<typeof GET>[0],
    );
    expect(NextResponse.redirect).toHaveBeenLastCalledWith("http://app.test/");
  });

  it("rejects absolute external URL as next", async () => {
    await GET(
      req(
        "http://app.test/callback?code=ok&next=https%3A%2F%2Fevil.com",
      ) as unknown as Parameters<typeof GET>[0],
    );
    expect(NextResponse.redirect).toHaveBeenLastCalledWith("http://app.test/");
  });

  it("allows safe relative path", async () => {
    await GET(
      req(
        "http://app.test/callback?code=ok&next=%2Fprofile",
      ) as unknown as Parameters<typeof GET>[0],
    );
    expect(NextResponse.redirect).toHaveBeenLastCalledWith(
      "http://app.test/profile",
    );
  });

  it("falls back to /login?error=auth when exchange fails", async () => {
    (
      supabaseState.current.client.auth as unknown as {
        exchangeCodeForSession: ReturnType<typeof vi.fn>;
      }
    ).exchangeCodeForSession = vi.fn(() =>
      Promise.resolve({ error: { message: "bad code" } }),
    );
    await GET(
      req(
        "http://app.test/callback?code=ok&next=%2Fprofile",
      ) as unknown as Parameters<typeof GET>[0],
    );
    expect(NextResponse.redirect).toHaveBeenLastCalledWith(
      "http://app.test/login?error=auth",
    );
  });
});
