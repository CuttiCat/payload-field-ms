# @cutticat/payload-field-ms structure

> File and directory organization of the Payload duration field.

## Contents

- [Overview](#overview)
- [Package directory](#package-directory)
- [Configuration](#configuration)

## Overview

`@cutticat/payload-field-ms` builds a Payload `number` field whose admin input speaks
[`@cutticat/ms`](https://www.npmjs.com/package/@cutticat/ms). Source lives in `lib/`,
tests in `tests/`, build output in `dist/`.

The root entry is safe to import from Payload config. `./client` is the admin component
and carries `"use client"`.

## Package directory

- `packages/field/`
  - `lib/` — library source
    - `field.ts` — `durationField`: config, import-map paths, wiring of validation and hooks
    - `validation.ts` — `createDurationValidation` and the draft-save hook, public for fields
      built by hand
    - `index.ts` — public entry
    - `client/` — `"use client"`
      - `DurationField.tsx` — admin input on Payload's `TextInput`: one value or chips
      - `DurationCell.tsx` — list-view cell on Payload's `DefaultCell`
      - `index.ts` — client entry
    - `internal/` — not exported from the package
      - `durations.ts` — text to milliseconds and back, field value items; server and client
      - `chips.ts` — chips of Payload's text input, from text and back
  - `tests/` — tests mirroring `lib/` (Node.js test runner, native type stripping)
    - `field.test.ts` — config, validation, draft hook as `durationField` wires them
    - `validation.test.ts` — the validation and the hook used on their own
    - `internal/durations.test.ts`, `internal/chips.test.ts`
  - `documents/` — this file and SCRIPTS
  - `dist/` — build output (generated, not committed)
    - `field/` — config entry
    - `client/` — admin components
  - `package.json`
  - `tsconfig.json`
  - `tsconfig.build.json`
  - `tsdown.config.ts`
  - `LICENSE.txt` — copy of the workspace license, so the npm package carries it
  - `README.md`

Workspace layout, lint, and CI live at the git root. See
[the workspace structure](../../../documents/STRUCTURE.md).

## Configuration

- **package.json** `imports` — subpath import `#/*` → `./lib/*`; tests import the code under
  test through it (`lib/` uses relative imports)
- **tsconfig.json** — TypeScript 7 for `lib/` and `tests/`; `.ts` import extensions and erasable
  syntax only, so Node.js runs the sources as is; JSX for the admin components; `lib` matches the
  `engines.node` floor plus `dom`
- **tsconfig.build.json** — extends tsconfig, `lib/` only for production build, with
  `isolatedDeclarations`
- **tsdown.config.ts** — two entries with sibling outputs, so one build's clean does not wipe
  the other: `lib/index.ts` → `dist/field/`, `lib/client/index.ts` → `dist/client/`
