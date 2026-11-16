# @cutticat/payload-field-ms

A [Payload CMS](https://payloadcms.com/) 3 `number` field edited as a duration. Editors type `10d`
or `1h 30m`, the database stores milliseconds, and the list view shows `1w 3d` instead of
`864000000`. The syntax is [`@cutticat/ms`](https://www.npmjs.com/package/@cutticat/ms).

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Negative durations](#negative-durations)
- [Validation](#validation)
- [What is stored](#what-is-stored)
- [API](#api)
- [Documentation](#documentation)
- [Requirements](#requirements)

## Overview

A timeout, a reminder offset, or a retention period is a number of milliseconds in code. A plain
Payload `number` field makes editors type `604800000` for a week. `durationField` keeps the
number column and changes only the admin:

- one value is a text input that reads `1w`, `90m`, `-2h`
- `hasMany` is a list of chips in the same syntax, like Payload's own `hasMany` number field
- the list view formats the stored numbers the same way

The input and the chips are Payload's own text input, so the field looks and behaves like the
rest of the admin. Messages come from Payload's translations, in every language it supports. No
plugin and no extra config.

## Installation

```bash
pnpm add @cutticat/payload-field-ms
```

`payload`, `@payloadcms/ui`, `react`, and `react-dom` are peer dependencies.

## Quick start

```typescript
import type { GlobalConfig } from "payload"
import { durationField } from "@cutticat/payload-field-ms"

export const Settings: GlobalConfig = {
  slug: "settings",
  fields: [
    durationField({ name: "sessionTimeoutMs", label: "Session timeout", required: true }),
    durationField({ name: "remindersMs", label: "Reminders", hasMany: true, maxRows: 3 }),
  ],
}
```

The options are those of a `number` field without `type`. `admin.components.Field` and `Cell` are
the duration ones; `admin.step` and `autoComplete` do not apply to a text input. Then run
`payload generate:importmap`: it picks up `@cutticat/payload-field-ms/client#DurationField` and
`#DurationCell`.

## Negative durations

`min` defaults to `0`, so a negative duration is rejected in the admin and by the API. An offset
that may point back in time removes the bound with `null`:

```typescript
durationField({ name: "offsetMs", min: null })
```

Any other `min` or `max` works as on a number field, in milliseconds.

## Validation

The field's `validate` runs on the server, for saves from the admin and the API:

- text the syntax does not cover, such as `5 мин`, is rejected with Payload's "This field has an
  invalid input" and stays in the input to fix; so is any other item that is not a finite number,
  such as a string in a `hasMany` value sent to the API
- `min` and `max` use Payload's messages with the numbers shown as durations: "-2h is less than
  the min allowed Value of 0ms."
- then Payload's number validation checks `required`, `minRows`, and `maxRows`, or your own
  `validate`, if you pass one

Payload does not validate a draft save unless `versions.drafts.validate` is on. Without it the
field drops text that did not parse, and a single value keeps what was saved before.

Until validation rejects it, unparsed text is in the value as `{ text: "5 мин" }`, and your own
`beforeValidate` and `beforeChange` hooks on the field see it there.

The API takes milliseconds. Payload itself turns a string sent to a single number field into a
number with `parseFloat`, so `"10d"` from a REST client becomes `10`. In the input a bare number
is milliseconds too: `30` is `30ms`.

A number field built by hand can use the same checks with `createDurationValidation` and
`dropUnparsedFromDraft`; both are needed with the duration input. The validation reads `min` and
`max` from the field config:

```typescript
import type { NumberField } from "payload"
import { createDurationValidation, dropUnparsedFromDraft } from "@cutticat/payload-field-ms"

const timeout: NumberField = {
  name: "timeoutMs",
  type: "number",
  min: 0,
  max: 86_400_000,
  validate: createDurationValidation(),
  hooks: { beforeChange: [dropUnparsedFromDraft] },
  admin: { components: { Field: "@cutticat/payload-field-ms/client#DurationField" } },
}
```

## What is stored

- One value: milliseconds, or `null` when the input is empty.
- `hasMany`: an ordered `number[]`, `[]` when there are no chips.

The input rounds to whole milliseconds, the smallest unit it shows: `0.4ms` is saved as `0`.

The input shows what was typed until the value changes elsewhere. After a reload it shows the
short form: `10d` comes back as `1w 3d`.

This is a duration, not a point in time. A timestamp shown in this syntax reads as a span of
years.

## API

### Root entry

- `durationField(options)` — a Payload `number` field config with the duration input, list cell,
  and validation. `options` is a number field config without `type`; `min` defaults to `0`,
  `null` removes a bound
- `DurationFieldOptions` — type of `options`
- `createDurationValidation(options?)` — the field's validation for a number field built by hand,
  with the bounds from its config; `CreateDurationValidationOptions`: `validate`, run after the
  duration checks instead of Payload's number validation
- `dropUnparsedFromDraft` — `beforeChange` hook that keeps unparsed text out of a draft save

### `./client`

- `DurationField` — the admin input. Payload loads it through the import map
- `DurationCell` — the list-view cell

## Documentation

- [Project structure](./documents/STRUCTURE.md)
- [Scripts](./documents/SCRIPTS.md)
- [Style guide](../../documents/STYLE_GUIDE.md)
- [Contributing](../../documents/CONTRIBUTING.md)

## Requirements

- Node.js >= 24.14.0
- pnpm >= 12.21.0 for development
- Payload >= 3.80 and < 4
- React >= 19
