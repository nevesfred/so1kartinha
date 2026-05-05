import { vi, type Mock } from "vitest";

/**
 * Builds a chainable Supabase query mock. Each method returns the same
 * object, and the terminal value comes from `.single()`, `.maybeSingle()`,
 * or awaiting the chain (via `then`).
 *
 * Example:
 *   const supabase = makeSupabaseMock({
 *     from: { profiles: { select: { data: { id: "u1" }, error: null } } },
 *     auth: { user: { id: "u1", email: "a@b.com" } },
 *   });
 */
export type QueryResult<T = unknown> = { data: T; error: unknown };

type FromConfig = {
  select?: QueryResult;
  insert?: QueryResult;
  update?: QueryResult;
  delete?: QueryResult;
  upsert?: QueryResult;
};

export type SupabaseMockConfig = {
  from?: Record<string, FromConfig>;
  auth?: {
    user?: { id: string; email?: string | null } | null;
    signInResult?: { error: { message: string } | null };
    signUpResult?: { error: { message: string } | null };
    signOutResult?: { error: { message: string } | null };
    signInWithOAuthResult?: {
      data: { url: string | null } | null;
      error: { message: string } | null;
    };
    updateUserResult?: { error: { message: string } | null };
  };
  storage?: {
    uploadResult?: { error: { message: string } | null };
    publicUrl?: string;
    signedUrl?: string;
    removeResult?: { error: { message: string } | null };
  };
  rpcResult?: QueryResult;
};

export function makeSupabaseMock(cfg: SupabaseMockConfig = {}) {
  const fromCalls: Array<{ table: string; method: string; args: unknown[] }> =
    [];

  function buildQueryBuilder(table: string, defaultResult: QueryResult) {
    let result = defaultResult;
    const builder: Record<string, unknown> = {};
    const passthroughMethods = [
      "select",
      "eq",
      "neq",
      "gt",
      "gte",
      "lt",
      "lte",
      "ilike",
      "like",
      "in",
      "is",
      "or",
      "order",
      "limit",
      "range",
      "filter",
      "match",
    ];
    for (const m of passthroughMethods) {
      builder[m] = vi.fn((...args: unknown[]) => {
        fromCalls.push({ table, method: m, args });
        return builder;
      });
    }
    builder.single = vi.fn(() => Promise.resolve(result));
    builder.maybeSingle = vi.fn(() => Promise.resolve(result));
    builder.then = (resolve: (v: QueryResult) => unknown) =>
      Promise.resolve(result).then(resolve);
    builder.__setResult = (next: QueryResult) => {
      result = next;
    };
    return builder;
  }

  const fromMock = vi.fn((table: string) => {
    const tableCfg = cfg.from?.[table] ?? {};
    const queryBuilder = buildQueryBuilder(
      table,
      tableCfg.select ?? { data: null, error: null },
    );
    queryBuilder.insert = vi.fn((...args: unknown[]) => {
      fromCalls.push({ table, method: "insert", args });
      const inner = buildQueryBuilder(
        table,
        tableCfg.insert ?? { data: null, error: null },
      );
      return inner;
    });
    queryBuilder.update = vi.fn((...args: unknown[]) => {
      fromCalls.push({ table, method: "update", args });
      const inner = buildQueryBuilder(
        table,
        tableCfg.update ?? { data: null, error: null },
      );
      return inner;
    });
    queryBuilder.delete = vi.fn((...args: unknown[]) => {
      fromCalls.push({ table, method: "delete", args });
      const inner = buildQueryBuilder(
        table,
        tableCfg.delete ?? { data: null, error: null },
      );
      return inner;
    });
    queryBuilder.upsert = vi.fn((...args: unknown[]) => {
      fromCalls.push({ table, method: "upsert", args });
      const inner = buildQueryBuilder(
        table,
        tableCfg.upsert ?? { data: null, error: null },
      );
      return inner;
    });
    return queryBuilder;
  });

  const auth = {
    getUser: vi.fn(() =>
      Promise.resolve({
        data: { user: cfg.auth?.user ?? null },
        error: null,
      }),
    ),
    signInWithPassword: vi.fn(() =>
      Promise.resolve(cfg.auth?.signInResult ?? { error: null }),
    ),
    signUp: vi.fn(() =>
      Promise.resolve(cfg.auth?.signUpResult ?? { error: null }),
    ),
    signOut: vi.fn(() =>
      Promise.resolve(cfg.auth?.signOutResult ?? { error: null }),
    ),
    signInWithOAuth: vi.fn(() =>
      Promise.resolve(
        cfg.auth?.signInWithOAuthResult ?? {
          data: { url: "https://oauth.test/redirect" },
          error: null,
        },
      ),
    ),
    updateUser: vi.fn(() =>
      Promise.resolve(cfg.auth?.updateUserResult ?? { error: null }),
    ),
  };

  const storage = {
    from: vi.fn(() => ({
      upload: vi.fn(() =>
        Promise.resolve(cfg.storage?.uploadResult ?? { error: null }),
      ),
      getPublicUrl: vi.fn(() => ({
        data: {
          publicUrl: cfg.storage?.publicUrl ?? "https://cdn.test/x.jpg",
        },
      })),
      createSignedUrl: vi.fn(() =>
        Promise.resolve({
          data: {
            signedUrl: cfg.storage?.signedUrl ?? "https://cdn.test/signed",
          },
          error: null,
        }),
      ),
      remove: vi.fn(() =>
        Promise.resolve(cfg.storage?.removeResult ?? { error: null }),
      ),
    })),
  };

  const rpc = vi.fn(() =>
    Promise.resolve(cfg.rpcResult ?? { data: null, error: null }),
  );

  return {
    client: { from: fromMock, auth, storage, rpc } as Record<string, unknown>,
    fromMock,
    auth,
    storage,
    rpc,
    fromCalls,
  };
}

/**
 * Stub `getTranslations` so that `t("key")` echoes the key. Tests assert on
 * the message key rather than the translated string.
 */
export function makeTranslator() {
  return Object.assign((key: string) => key, {
    rich: (key: string) => key,
    raw: (key: string) => key,
    has: () => true,
  });
}

/**
 * Stable next-intl mock for client components. Use:
 *
 *   vi.mock("next-intl", () => nextIntlClientMock());
 */
export function nextIntlClientMock() {
  const t = (key: string) => key;
  return {
    useTranslations: () =>
      Object.assign(t, {
        rich: (key: string) => key,
        raw: (key: string) => key,
        has: () => true,
      }),
    useLocale: () => "pt-PT",
    useFormatter: () => ({
      dateTime: (d: Date | string) => String(d),
      number: (n: number) => String(n),
    }),
  };
}

/**
 * Build a FormData with the provided fields. Files can be passed directly.
 */
export function buildFormData(
  fields: Record<string, string | File | undefined | null>,
  multi: Record<string, Array<string | File>> = {},
): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    fd.set(k, v);
  }
  for (const [k, values] of Object.entries(multi)) {
    for (const v of values) fd.append(k, v);
  }
  return fd;
}

/**
 * Throws a tagged error so tests can assert that `redirect()` was called
 * without letting Server Action code keep running past it.
 */
export class RedirectError extends Error {
  constructor(public readonly url: string) {
    super(`__redirect__:${url}`);
  }
}

export function redirectMock(): Mock {
  return vi.fn((url: string) => {
    throw new RedirectError(url);
  });
}
