# Verdant

[![CI](https://github.com/SPWebDesigns/verdant/actions/workflows/ci.yml/badge.svg)](https://github.com/SPWebDesigns/verdant/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

**A modern, responsive e-commerce storefront for a plant shop, with AI-powered natural-language search.**

Shoppers can type *“pet safe plant for a dark bathroom under $40”* and the store turns it into structured filters (light, pet safety, care level, budget, category) and shows what it understood. The full purchase flow is there: catalog, filters, product variants, persistent cart, checkout with validation, and order confirmation.

Built with **Next.js 16** (App Router, React Server Components, Cache Components, Server Actions) and **React 19**, backed by **PostgreSQL** through **Drizzle ORM**, and tested with **Vitest**, **Testing Library** and **Playwright**.

![Home](docs/screenshots/home.png)

<table>
  <tr>
    <td><img src="docs/screenshots/ai-search.png" alt="AI search showing interpreted filters" /></td>
    <td><img src="docs/screenshots/product.png" alt="Product page with variants" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/shop.png" alt="Catalog with filters" /></td>
    <td><img src="docs/screenshots/cart.png" alt="Cart with free-shipping progress" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/checkout.png" alt="Checkout form" /></td>
    <td align="center"><img src="docs/screenshots/mobile.png" alt="Mobile home" width="260" /></td>
  </tr>
</table>

## Features

- **AI search.** Natural language is turned into typed catalog filters with the AI SDK and a Zod schema. The UI shows what was understood as chips. When no API key is set, or the model fails, a deterministic rule-based parser takes over, so search never breaks.
- **Catalog.** Filter by category, light, care level, price and pet safety, and sort the results. Every filter is a URL, so results can be shared and bookmarked, and the back button works.
- **Product pages.** Statically prerendered, with size and colour variants, per-variant price and stock, care facts, related products and `schema.org` Product JSON-LD.
- **Cart.** Stored server-side and identified by an httpOnly cookie. Quantity changes update optimistically with `useOptimistic`, and there is a free-shipping progress bar.
- **Checkout.** A progressively enhanced form (`useActionState`) with field-level validation on the server and live delivery pricing. Each order is placed in one transaction.
- **Polish.** Responsive layout, accessible markup (labelled controls, live regions, skip link), loading skeletons and a custom 404. Product images are drawn as SVG.

## Architecture

```mermaid
flowchart LR
  subgraph Next.js
    RSC[Server Components<br/>'use cache' catalog] --> Lib
    SA[Server Actions<br/>cart & checkout] --> Lib
    Lib[Domain layer<br/>src/lib] --> DB[(PostgreSQL / PGlite)]
    Lib --> AI[LLM via AI SDK<br/>optional]
  end
  Browser -->|HTML stream| RSC
  Browser -->|form posts| SA
```

### Key decisions

| Decision | Why |
| --- | --- |
| **Cache Components + tags** | Catalog reads use `"use cache"` and the `products` tag, so pages are served from a static shell. Checkout calls `updateTag('products')` after stock changes. Cart and checkout are the only per-request parts, each streamed inside `<Suspense>`. |
| **Domain logic outside the framework** | `src/lib/commerce.ts` holds no Next.js code. Server actions are thin wrappers, and integration tests call the domain functions directly against a real Postgres engine. |
| **Transactional checkout** | Placing an order locks the variant rows (`FOR UPDATE`), re-checks stock, decrements it, saves price snapshots and empties the cart, all in one transaction. A test proves that an oversold cart rolls back completely. |
| **AI with a safety net** | The model output is validated against a Zod schema before it is used. Failures and timeouts fall back to the rule parser, and results are cached per query so a repeated search doesn't call the model again. |
| **One filter schema** | URL params, sidebar links and AI output all go through the same Zod `filtersSchema`. Invalid params are dropped instead of crashing the page. |
| **PGlite for zero setup** | Without `DATABASE_URL`, the app runs an embedded Postgres in WASM with the same migrations. Anyone can clone the repo and run `npm run dev`. Docker and CI use real PostgreSQL. |
| **SVG product art** | Product images are drawn from a small recipe stored in the database. The repo stays self-contained, with no stock-photo licences and no image requests. |

## Getting started

Requires Node.js 22.12+.

```bash
npm install
npm run dev        # http://localhost:3000 (embedded database, auto-migrated and seeded)
```

To turn on LLM-powered search, copy `.env.example` to `.env.local` and set an API key.

### With Docker (PostgreSQL)

```bash
docker compose up --build   # http://localhost:3000
```

## Testing

| Layer | Tools | Covers |
| --- | --- | --- |
| Unit | Vitest | Pricing and shipping rules, filter parsing and serialisation, NL-search rule parser, AI output mapping with a mocked model |
| Integration | Vitest + PGlite | Cart merging, stock limits, sold-out variants, transactional checkout and rollback, order snapshots |
| Component | Testing Library | Variant picker, add-to-cart success and error states, order summary |
| End to end | Playwright | Filtering and sorting, the full purchase flow (validation, express shipping, confirmation), AI search, 404 page, mobile journey |

```bash
npm test          # unit + integration + component
npm run e2e       # Playwright against a production build
```

CI runs lint, type checks, all test suites with coverage, a production build smoke-tested against a real PostgreSQL service, and the Playwright suite.

## Project structure

```
src/
├── app/                 routes: home, shop, search, products/[slug], cart, checkout, order/[number]
│   └── actions.ts       server actions (cart, checkout)
├── components/          UI (server components by default; client only where interactive)
├── db/                  Drizzle schema, connection, seed catalog
└── lib/
    ├── ai/              natural-language search (LLM + rule fallback)
    ├── catalog.ts       cached catalog queries
    ├── commerce.ts      cart & checkout domain logic
    ├── filters.ts       shared filter schema
    └── pricing.ts       totals and shipping rules
e2e/                     Playwright specs
test/                    integration tests
```

## License

MIT
