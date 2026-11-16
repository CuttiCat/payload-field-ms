# Playground scripts

> Commands from [`package.json`](../package.json) in `packages/dev`.

## Contents

- [Scripts](#scripts)

## Scripts

| Script | What it does |
| --- | --- |
| `dev` | Next dev server (`next dev`, port 3000) |
| `typecheck` | `tsc --noEmit` (TypeScript 6, see below) |
| `generate:importmap` | Writes `src/app/(payload)/admin/importMap.js` |
| `generate:types` | Writes `src/payload/types.ts` |
| `clean` | Deletes `.next` |

The playground stays on TypeScript 6: Next.js reads `tsconfig.json` through the TypeScript JS API
(`readConfigFile`, `parseJsonConfigFileContent`), which TypeScript 7.0 does not ship.

Run `pnpm run build` from the git root first, so `@cutticat/payload-field-ms` resolves from
`packages/field/dist`.
