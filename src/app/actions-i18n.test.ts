import { describe, it, expect, vi } from "vitest";

const cookieSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve({ set: cookieSet })),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { setLocale } from "./actions-i18n";
import { revalidatePath } from "next/cache";

describe("setLocale", () => {
  it("sets the NEXT_LOCALE cookie with a one-year max-age and revalidates /", async () => {
    await setLocale("en");
    expect(cookieSet).toHaveBeenCalledWith("NEXT_LOCALE", "en", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("accepts pt-PT", async () => {
    await setLocale("pt-PT");
    expect(cookieSet).toHaveBeenCalledWith(
      "NEXT_LOCALE",
      "pt-PT",
      expect.any(Object),
    );
  });
});
