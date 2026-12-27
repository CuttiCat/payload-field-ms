# Playground structure

> File and directory organization of `@cutticat/payload-field-ms-dev` (`packages/dev`).

## Contents

- [Overview](#overview)
- [Package directory](#package-directory)
- [Configuration](#configuration)

## Overview

Private Next.js + Payload 3 app. It depends on `@cutticat/payload-field-ms` via `workspace:*`
as an injected copy of `packages/field`, built output included (see
[Configuration](#configuration)).

## Package directory

- `packages/dev/`
  - `src/`
    - `app/(payload)/` — admin UI and REST (`/api/[...slug]`)
      - `admin/importMap.js` — Payload import map (generated)
      - `admin/[[...segments]]/` — admin catch-all
    - `app/(frontend)/` — redirects `/` to `/admin`
    - `payload/`
      - `config.ts` — SQLite, Users, Samples, Durations global
      - `collections/` — `Users` (auth), `Samples` (list cell)
      - `globals/` — `Durations` (single and `hasMany` durations, plus temporary stock
        number fields)
      - `types.ts` — generated Payload types
    - `lib/paths.ts` — `src/`, `data/`
  - `data/` — SQLite (`payload.db`, gitignored)
  - `next.config.ts` — `withPayload`
  - `tsconfig.json` — `@/*` → `./src/*`, `@payload-config` → `src/payload/config.ts`
  - `.next/` — Next cache (gitignored)
  - `documents/` — this file and SCRIPTS
  - `README.md`
  - `package.json`

## Configuration

- **src/payload/config.ts** — every Payload admin language, global `durations`, collection
  `samples`; admin user is created on first boot
- **package.json** `dependenciesMeta` — the field is injected: with a plain workspace link it would
  load its own TypeScript 7 build of `@payloadcms/ui`, the admin would run two copies of it, and the
  field components would find the admin context empty and fail
- **tsconfig.json** — TypeScript 6 (Next.js needs the TypeScript JS API); paths without
  `baseUrl`, which TypeScript 6 deprecates; Next `jsx: react-jsx`; `next-env.d.ts` excluded so
  `tsc --noEmit` does not need `.next`
