# @cutticat/payload-field-ms structure

> File and directory organization of the `payload-field-ms` git repository.

## Contents

- [Overview](#overview)
- [Root directory](#root-directory)
- [Configuration](#configuration)

## Overview

pnpm workspace. The git root is `@cutticat/payload-field-ms-root` (`private`). Packages:

- [`packages/field`](../packages/field) — `@cutticat/payload-field-ms`, published to npm
- [`packages/dev`](../packages/dev) — `@cutticat/payload-field-ms-dev`, Payload admin playground
  (not published)

Package layout lives next to the code:

- [Field structure](../packages/field/documents/STRUCTURE.md)
- [Playground structure](../packages/dev/documents/STRUCTURE.md)

## Root directory

- `payload-field-ms/`
  - `packages/`
    - `field/` — published library (see its STRUCTURE)
    - `dev/` — playground (see its STRUCTURE)
  - `documents/` — workspace docs (STYLE_GUIDE, CONTRIBUTING, this file, root scripts)
  - `package.json` — `@cutticat/payload-field-ms-root`
  - `pnpm-workspace.yaml`
  - `pnpm-lock.yaml`
  - `biome.json`
  - `gitflic-ci.yaml`
  - `.markdownlint.json`
  - `.editorconfig`
  - `.gitignore`
  - `.cursorignore`
  - `.gitattributes`
  - `.vscode/`
    - `settings.json`
    - `extensions.json`
  - `LICENSE.txt`
  - `README.md` — workspace readme

## Configuration

- **biome.json** — lint and format at the git root; ignores generated `importMap.js`,
  `next-env.d.ts`, and Payload `types.ts`
- **.markdownlint.json** — Markdown line length **100** (MD013); see
  [STYLE_GUIDE.md](STYLE_GUIDE.md#markdown)
- **gitflic-ci.yaml** — lint → test/build → publish `@cutticat/payload-field-ms` from a tag pipeline
- **pnpm-workspace.yaml** — `packages/*`
