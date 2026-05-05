# so1kartinha — guia para Claude

Este arquivo é a fonte de verdade da stack, padrões e fluxo do projeto. Ler antes de qualquer decisão arquitetural.

## Status do projeto

**Bootstrap concluído** em 2026-05-02. Scaffold + clientes Supabase + middleware + tipo placeholder estão no lugar. Próximo passo: aplicar a primeira migration do schema (`supabase/migrations/<timestamp>_init_schema.sql`).

## Stack (definitiva)

| Camada | Escolha |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Estilo | Tailwind CSS |
| UI | shadcn/ui (Radix primitives + Tailwind) |
| Auth | Supabase Auth (`@supabase/ssr` com cookies) |
| DB | Supabase Postgres + Row Level Security (RLS) |
| Storage | Supabase Storage |
| Mutações | Server Actions (`"use server"`) |
| Validação | Zod (em Server Actions e Route Handlers) |
| Pagamentos | Stripe Checkout Session (modo `payment`) |
| API | Route Handlers em `src/app/api/` (apenas quando webhook/3rd-party) |
| Lint | ESLint (config padrão do create-next-app) |
| Format | Prettier (rodado por hook automaticamente) |
| Testes | Vitest + @testing-library/react + jsdom, mocks de Supabase/next-intl/next/* |
| Layout | Single repo, `src/` directory, alias `@/*` |

**Fora de escopo (não usar sem pedir):** ORM externo (Drizzle/Prisma), TanStack Query, react-hook-form, backend separado, monorepo. Se algo aqui virar limitante, parar e perguntar antes de adicionar dependência nova.

## Bootstrap

Rodar na raiz `c:\Users\fredn\Documents\so1kartinha`, em ordem:

```bash
# 1. Scaffold Next.js
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm

# 2. Dependências Supabase
npm i @supabase/supabase-js @supabase/ssr

# 3. shadcn/ui (aceitar defaults; style: new-york, base color: neutral, CSS variables: yes)
npx shadcn@latest init

# 4. Prettier (para o hook funcionar)
npm i -D prettier prettier-plugin-tailwindcss

# 5. Supabase CLI (uma vez por máquina, se ainda não tiver)
npm i -D supabase
npx supabase init
```

Após o bootstrap, criar os arquivos da seção [Padrões Supabase](#padrões-supabase) e adicionar um `.env.local` (ver [Variáveis de ambiente](#variáveis-de-ambiente)).

## Estrutura de pastas

```
src/
  app/
    (auth)/              # rotas de auth (login, signup, callback)
    (app)/               # rotas autenticadas
    api/                 # Route Handlers — só para webhooks/integrações
    layout.tsx
    page.tsx
  components/
    ui/                  # shadcn/ui (gerado, não editar manualmente sem motivo)
    <feature>/           # componentes de domínio
  lib/
    supabase/
      client.ts          # browser client
      server.ts          # server client (RSC, Server Actions, Route Handlers)
      middleware.ts      # cliente para o middleware (refresh de sessão)
    utils.ts             # cn() e helpers genéricos
  hooks/                 # React hooks customizados (Client Components)
  types/
    database.ts          # tipos gerados pelo Supabase (`supabase gen types`)
middleware.ts            # raiz do projeto, refresh de sessão
supabase/
  migrations/            # SQL migrations versionadas
  config.toml
```

## Padrões Supabase

### Auth — três clientes, um por contexto

`@supabase/ssr` exige clientes diferentes por ambiente. **Nunca** usar `createClient` de `@supabase/supabase-js` direto em código de app.

- `src/lib/supabase/client.ts` — `createBrowserClient` para Client Components.
- `src/lib/supabase/server.ts` — `createServerClient` lendo/escrevendo cookies via `next/headers`. Usar em Server Components, Server Actions e Route Handlers.
- `src/lib/supabase/middleware.ts` + `middleware.ts` na raiz — refresh do token a cada request. Sem isso, sessão expira em background.

### DB

- **RLS é a fronteira de segurança.** Ativar em toda tabela. Policies por feature, escritas em SQL no migration que cria a tabela.
- **Acesso via PostgREST** (cliente Supabase) na maioria dos casos. SQL bruto via `.rpc()` quando precisar de query/CTE complexa.
- **Tipos**: gerar com `npx supabase gen types typescript --local > src/types/database.ts` após cada migration. Usar `Database` em `createClient<Database>()` para queries type-safe.
- **Migrations**: criar com `npx supabase migration new <nome>`. Aplicar local com `npx supabase db reset`. Push para remoto com `npx supabase db push` (após `supabase link`).

### Mutações — Server Actions, não Route Handlers

Padrão para qualquer mutação (create/update/delete):

```ts
// src/app/(app)/items/actions.ts
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createItem(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("items").insert({ name: formData.get("name") });
  if (error) throw error;
  revalidatePath("/items");
}
```

Route Handlers (`src/app/api/...`) só para: webhooks (Stripe, Supabase auth hooks), endpoints chamados por terceiros, ou OAuth callbacks que precisam de URL fixa.

### Storage

- Buckets criados via SQL migration (`storage.buckets`) ou dashboard.
- Policies de Storage em SQL — mesmo padrão de RLS.
- Upload via `supabase.storage.from("bucket").upload(...)` em Server Action.
- Para arquivos privados: `createSignedUrl()` server-side; nunca expor URL pública.

## UI — shadcn/ui

- Adicionar componentes com `npx shadcn@latest add <name>` (ex: `button`, `input`, `dialog`).
- Componentes ficam em `src/components/ui/`. Editar livremente — é código do projeto, não dependência.
- `cn()` em `src/lib/utils.ts` é o helper canônico para merge de classes Tailwind.
- Manter `prettier-plugin-tailwindcss` ativo (ordena classes Tailwind automaticamente).

## Convenções de código

- **Server Components por padrão.** `"use client"` só quando precisar de estado, efeitos, browser APIs, ou eventos. Buscar dados em RSC, mutar em Server Actions.
- **Sem `useEffect` para fetch inicial.** Buscar em RSC e passar como prop.
- **`async`/`await` em RSC** — não `useEffect`/`useState` para data.
- **Erros**: lançar em Server Actions/RSC; `error.tsx` e `not-found.tsx` por rota.
- **Nomes de arquivo**: `kebab-case.tsx` para componentes, `kebab-case.ts` para utilities. Componentes exportados em `PascalCase`.
- **Imports absolutos** via `@/...`. Sem `../../../` profundo.
- **Sem comentários óbvios.** Código explica o "o quê"; comentários só para o "porquê" não-óbvio.
- **Sem dependências novas sem perguntar.** A stack acima é deliberadamente enxuta.

## Comandos do dia-a-dia

```bash
npm run dev                          # dev server (localhost:3000)
npm run build                        # build de produção
npm run lint                         # ESLint
npm run test                         # Vitest em modo watch
npm run test:run                     # Vitest single-pass (CI / pre-commit)
npx tsc --noEmit                     # type check
npx prettier --write .               # formatar tudo (raro — hook já faz)

npx supabase start                   # subir Supabase local (precisa Docker)
npx supabase stop
npx supabase migration new <nome>    # criar migration vazia
npx supabase db reset                # reset local + reaplicar migrations + seed
npx supabase db push                 # aplicar migrations no projeto remoto
npx supabase gen types typescript --local > src/types/database.ts
```

## Variáveis de ambiente

`.env.local` (gitignored — template em `.env.local.example`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # server-only, NUNCA prefixar com NEXT_PUBLIC_

STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
LISTING_FEE_CENTS=299           # valor da taxa de publicação em cêntimos (€)

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`SERVICE_ROLE_KEY` só em código que **comprovadamente** roda apenas em servidor (Route Handlers, Server Actions com checagem). Em qualquer dúvida, usar o cliente normal e deixar RLS proteger.

## Testes

- **Sempre escrever/atualizar testes na mesma mudança que toca em código.** Não é passo separado.
- Setup: [vitest.config.ts](vitest.config.ts) + [vitest.setup.ts](vitest.setup.ts) (jsdom + jest-dom matchers + env vars de teste).
- Helpers em [src/test/helpers.ts](src/test/helpers.ts): `makeSupabaseMock`, `makeTranslator`, `nextIntlClientMock`, `buildFormData`, `RedirectError`/`redirectMock`.
- **Server Actions com `redirect()`**: mock de `next/navigation` atira `RedirectError`; teste com `.rejects.toMatchObject({ url: "..." })`.
- **Server Actions com Supabase**: mockar `@/lib/supabase/server` (e `@/lib/supabase/admin` se aplicável) com `makeSupabaseMock(...)`. Inspecionar `fromCalls` para validar inserts/updates.
- **Client forms (`useActionState`)**: mockar a action importada com `vi.fn()` que devolve `{ error }` ou `{ ok: true }`. Para forms com muitos campos `required`, usar `fireEvent.submit(container.querySelector("form")!)` — jsdom bloqueia clicks via HTML5 validation.
- **RSC (async components)**: invocar diretamente (`await Component(props)`) e passar a `render(...)`.
- Localização: nos testes, `t("key")` devolve a própria key — assertiva é sobre a key, não o texto traduzido.

Ficheiros de teste vivem ao lado do código (`*.test.ts`, `*.test.tsx`).

## Automação

- Hook `PostToolUse` em [.claude/hooks/format-on-write.ps1](.claude/hooks/format-on-write.ps1) roda Prettier automaticamente após `Edit`/`Write`/`MultiEdit`. Não pedir formatação manual.
- Permissões em [.claude/settings.json](.claude/settings.json) já cobrem `npm`, `npx prettier`, `npx eslint`, `create-next-app`. Comandos `supabase`/`tsc`/`next` herdam do settings global.
