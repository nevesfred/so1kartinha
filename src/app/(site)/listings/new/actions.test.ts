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
const adminState: { current: ReturnType<typeof makeSupabaseMock> } = {
  current: makeSupabaseMock(),
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve(supabaseState.current.client)),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => adminState.current.client),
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

import { createListing } from "./actions";
import { revalidatePath } from "next/cache";

const FUTURE_DATE = "2099-01-15";
const FUTURE_DATE_LATER = "2099-01-30";
const PAST_DATE = "2000-01-01";

const validBase = {
  origin_city: "Lisboa",
  destination_city: "Paris",
  departure_date: FUTURE_DATE,
  available_kg: "5",
  price_eur: "4",
  description: "10+ chars description here",
  contact_method: "whatsapp",
  contact_value: "+351911",
};

beforeEach(() => {
  supabaseState.current = makeSupabaseMock({
    auth: { user: { id: "u1" } },
  });
  adminState.current = makeSupabaseMock({
    from: {
      listings: { insert: { data: { id: "L1" }, error: null } },
      listing_photos: { insert: { data: null, error: null } },
    },
    storage: { uploadResult: { error: null } },
  });
});

describe("createListing — auth", () => {
  it("returns error when not authenticated", async () => {
    supabaseState.current = makeSupabaseMock({ auth: { user: null } });
    const result = await createListing(null, buildFormData(validBase));
    expect(result?.error).toBe("err.notAuthenticated");
  });
});

describe("createListing — validation", () => {
  it("rejects departure_date in the past", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, departure_date: PAST_DATE }),
    );
    expect(result?.error).toBe("err.departureFuture");
  });

  it("rejects non-numeric kg", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, available_kg: "abc" }),
    );
    expect(result?.error).toBe("err.kgInvalid");
  });

  it("rejects negative kg", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, available_kg: "-1" }),
    );
    expect(result?.error).toBe("err.kgPositive");
  });

  it("rejects kg above 50", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, available_kg: "51" }),
    );
    expect(result?.error).toBe("err.kgMax");
  });

  it("rejects price above 10000", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, price_eur: "10001" }),
    );
    expect(result?.error).toBe("err.priceMax");
  });

  it("rejects description shorter than 10 chars", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, description: "short" }),
    );
    expect(result?.error).toBe("err.descriptionShort");
  });

  it("rejects unknown contact_method", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, contact_method: "telegram" }),
    );
    // Zod returns its default `enum` error for invalid_enum_value, which the
    // action passes through as the first issue's message — not our i18n key.
    expect(result?.error).toBeTruthy();
  });
});

describe("createListing — happy path", () => {
  it("inserts offer listing with price in cents and redirects to detail page", async () => {
    await expect(
      createListing(null, buildFormData(validBase)),
    ).rejects.toMatchObject({ url: "/listings/L1" });

    const insert = adminState.current.fromCalls.find(
      (c) => c.table === "listings" && c.method === "insert",
    );
    expect(insert?.args[0]).toMatchObject({
      owner_id: "u1",
      kind: "offer",
      origin_city: "Lisboa",
      destination_city: "Paris",
      departure_date: FUTURE_DATE,
      departure_date_to: null,
      available_kg: 5,
      price_cents: 400,
      description: "10+ chars description here",
      contact_method: "whatsapp",
      contact_value: "+351911",
      status: "active",
    });
    expect(insert?.args[0]).not.toHaveProperty("paid_at");

    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("inserts request listing with null price, departure window and ignores any submitted price_eur", async () => {
    const fd = buildFormData({
      ...validBase,
      kind: "request",
      price_eur: "999",
      departure_date_to: FUTURE_DATE_LATER,
    });
    await expect(createListing(null, fd)).rejects.toMatchObject({
      url: "/listings/L1",
    });

    const insert = adminState.current.fromCalls.find(
      (c) => c.table === "listings" && c.method === "insert",
    );
    expect(insert?.args[0]).toMatchObject({
      owner_id: "u1",
      kind: "request",
      origin_city: "Lisboa",
      destination_city: "Paris",
      departure_date: FUTURE_DATE,
      departure_date_to: FUTURE_DATE_LATER,
      available_kg: 5,
      price_cents: null,
      status: "active",
    });
  });

  it("rejects request listing without departure_date_to", async () => {
    const result = await createListing(
      null,
      buildFormData({ ...validBase, kind: "request" }),
    );
    expect(result?.error).toBe("err.departureToMissing");
  });

  it("rejects request listing where departure_date_to is before departure_date", async () => {
    const result = await createListing(
      null,
      buildFormData({
        ...validBase,
        kind: "request",
        departure_date: FUTURE_DATE_LATER,
        departure_date_to: FUTURE_DATE,
      }),
    );
    expect(result?.error).toBe("err.dateRangeInvalid");
  });

  it("uploads attached photos and inserts listing_photos rows in order", async () => {
    const photo1 = new File([new Uint8Array(10)], "a.jpg", {
      type: "image/jpeg",
    });
    const photo2 = new File([new Uint8Array(10)], "b.png", {
      type: "image/png",
    });
    const fd = buildFormData(validBase, { photos: [photo1, photo2] });

    try {
      await createListing(null, fd);
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }

    const photoInserts = adminState.current.fromCalls.filter(
      (c) => c.table === "listing_photos" && c.method === "insert",
    );
    expect(photoInserts).toHaveLength(2);
    expect(photoInserts[0].args[0]).toMatchObject({
      listing_id: "L1",
      position: 0,
    });
    expect(photoInserts[1].args[0]).toMatchObject({
      listing_id: "L1",
      position: 1,
    });
  });

  it("skips a photo that fails to upload but still inserts the others", async () => {
    let call = 0;
    adminState.current.storage.from = vi.fn(() => ({
      upload: vi.fn(() => {
        call++;
        return Promise.resolve(
          call === 1 ? { error: { message: "boom" } } : { error: null },
        );
      }),
      getPublicUrl: vi.fn(() => ({ data: { publicUrl: "x" } })),
      createSignedUrl: vi.fn(),
      remove: vi.fn(),
    })) as unknown as typeof adminState.current.storage.from;

    const photo1 = new File([new Uint8Array(10)], "a.jpg", { type: "image/jpeg" });
    const photo2 = new File([new Uint8Array(10)], "b.png", { type: "image/png" });
    const fd = buildFormData(validBase, { photos: [photo1, photo2] });

    try {
      await createListing(null, fd);
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }

    const photoInserts = adminState.current.fromCalls.filter(
      (c) => c.table === "listing_photos" && c.method === "insert",
    );
    expect(photoInserts).toHaveLength(1);
    expect(photoInserts[0].args[0]).toMatchObject({ position: 0 });
  });

  it("skips photos with disallowed MIME type and oversized photos", async () => {
    const goodPhoto = new File([new Uint8Array(10)], "ok.jpg", {
      type: "image/jpeg",
    });
    const badType = new File([new Uint8Array(10)], "evil.svg", {
      type: "image/svg+xml",
    });
    const oversized = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      "huge.png",
      { type: "image/png" },
    );
    const fd = buildFormData(validBase, {
      photos: [goodPhoto, badType, oversized],
    });

    try {
      await createListing(null, fd);
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }

    const photoInserts = adminState.current.fromCalls.filter(
      (c) => c.table === "listing_photos" && c.method === "insert",
    );
    expect(photoInserts).toHaveLength(1);
    const path = (photoInserts[0].args[0] as { storage_path: string })
      .storage_path;
    expect(path.endsWith(".jpg")).toBe(true);
  });

  it("derives storage extension from MIME type, not from user-controlled filename", async () => {
    const photo = new File([new Uint8Array(10)], "totally-not-a-script.exe", {
      type: "image/png",
    });
    const fd = buildFormData(validBase, { photos: [photo] });

    try {
      await createListing(null, fd);
    } catch (err) {
      if (!(err instanceof RedirectError)) throw err;
    }

    const photoInsert = adminState.current.fromCalls.find(
      (c) => c.table === "listing_photos" && c.method === "insert",
    );
    const path = (photoInsert?.args[0] as { storage_path: string }).storage_path;
    expect(path.endsWith(".png")).toBe(true);
    expect(path).not.toContain(".exe");
  });

  it("returns DB error when listings.insert fails", async () => {
    adminState.current = makeSupabaseMock({
      from: {
        listings: { insert: { data: null, error: { message: "rls" } } },
      },
    });
    const result = await createListing(null, buildFormData(validBase));
    expect(result?.error).toBe("rls");
  });
});
