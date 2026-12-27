# @cutticat/payload-field-ms-dev

Private Payload 3 + Next.js playground for [`@cutticat/payload-field-ms`](../field). Not published.

## Run

From the git root:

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
`devdevdev`. **Durations** has one value, a chip list, and two temporary stock number fields.
**Samples** is the list view for the duration cell.

The app loads the field from an injected copy of `packages/field`, which pnpm refreshes after
`pnpm run build`. Rebuild the field after you change `lib/`, then restart Next if it is running.

## Documentation

- [Structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Workspace contributing](../../documents/CONTRIBUTING.md)
- [Style guide](../../documents/STYLE_GUIDE.md)
