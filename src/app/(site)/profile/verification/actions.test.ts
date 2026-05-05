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

import { submitVerification } from "./actions";

function pdfFile(size = 100) {
  return new File([new Uint8Array(size)], "doc.pdf", {
    type: "application/pdf",
  });
}

beforeEach(() => {
  supabaseState.current = makeSupabaseMock({
    auth: { user: { id: "u1" } },
    from: { verifications: { insert: { data: null, error: null } } },
    storage: { uploadResult: { error: null } },
  });
});

describe("submitVerification", () => {
  it("rejects unauthenticated users", async () => {
    supabaseState.current = makeSupabaseMock({ auth: { user: null } });
    const result = await submitVerification(
      null,
      buildFormData({
        document_type: "national_id",
        document: pdfFile(),
      }),
    );
    expect(result?.error).toBe("session_expired");
  });

  it("rejects an unknown document_type", async () => {
    const result = await submitVerification(
      null,
      buildFormData({
        document_type: "fingerprint",
        document: pdfFile(),
      }),
    );
    expect(result?.error).toBe("invalid_document_type");
  });

  it("requires a document file", async () => {
    const result = await submitVerification(
      null,
      buildFormData({ document_type: "passport" }),
    );
    expect(result?.error).toBe("attach_document");
  });

  it("rejects a disallowed mime type", async () => {
    const result = await submitVerification(
      null,
      buildFormData({
        document_type: "passport",
        document: new File([new Uint8Array(10)], "doc.txt", {
          type: "text/plain",
        }),
      }),
    );
    expect(result?.error).toBe("accepted_formats");
  });

  it("rejects files over 10MB", async () => {
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], "doc.pdf", {
      type: "application/pdf",
    });
    const result = await submitVerification(
      null,
      buildFormData({ document_type: "passport", document: big }),
    );
    expect(result?.error).toBe("file_too_large");
  });

  it("returns upload error when storage fails", async () => {
    supabaseState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      storage: { uploadResult: { error: { message: "boom" } } },
    });
    const result = await submitVerification(
      null,
      buildFormData({ document_type: "passport", document: pdfFile() }),
    );
    expect(result?.error).toMatch(/upload_failed.*boom/);
  });

  it("rolls back the uploaded file when DB insert fails", async () => {
    const removeSpy = vi.fn(() => Promise.resolve({ error: null }));
    supabaseState.current = makeSupabaseMock({
      auth: { user: { id: "u1" } },
      from: {
        verifications: {
          insert: { data: null, error: { message: "duplicate" } },
        },
      },
    });
    supabaseState.current.client.storage = {
      from: vi.fn(() => ({
        upload: vi.fn(() => Promise.resolve({ error: null })),
        getPublicUrl: vi.fn(),
        createSignedUrl: vi.fn(),
        remove: removeSpy,
      })),
    } as unknown as typeof supabaseState.current.client.storage;

    const result = await submitVerification(
      null,
      buildFormData({ document_type: "passport", document: pdfFile() }),
    );
    expect(result?.error).toBe("duplicate");
    expect(removeSpy).toHaveBeenCalled();
  });

  it("redirects to /profile/verification?submitted=1 on success", async () => {
    await expect(
      submitVerification(
        null,
        buildFormData({ document_type: "passport", document: pdfFile() }),
      ),
    ).rejects.toMatchObject({ url: "/profile/verification?submitted=1" });
  });
});
