# @cutticat/payload-field-ms

pnpm workspace for the Payload duration field and a local admin playground.

## Packages

- [`packages/field`](./packages/field) — `@cutticat/payload-field-ms`, published to npm
- [`packages/dev`](./packages/dev) — `@cutticat/payload-field-ms-dev`, Payload 3 + Next playground
  (not published)

The workspace root is `@cutticat/payload-field-ms-root` (`private`).

## Development

```bash
pnpm install
pnpm run build
```

Then:

```bash
cd packages/dev
pnpm dev
```

Open [http://localhost:3000/admin](http://localhost:3000/admin). Sign in with `dev@local.test` /
`devdevdev`, then open **Durations**.

The playground loads the field from `packages/field/dist` (`workspace:*`). Rebuild the field
after you change `lib/` if Next is already running.

## Documentation

- [Field README (npm)](./packages/field/README.md)
- [Playground README](./packages/dev/README.md)
- [Workspace structure](./documents/STRUCTURE.md)
- [Contributing](./documents/CONTRIBUTING.md)
