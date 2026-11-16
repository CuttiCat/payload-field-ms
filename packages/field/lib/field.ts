import type { NumberField, NumberFieldValidation } from "payload"
import type { DistributiveOmit, FullyUndefinable } from "@cutticat/types"
import { createDurationValidation, dropUnparsedFromDraft } from "./validation.js"

/** Import-map path of the admin input. */
const fieldComponent = "@cutticat/payload-field-ms/client#DurationField"

/** Import-map path of the list-view cell. */
const cellComponent = "@cutticat/payload-field-ms/client#DurationCell"

/** Shown in an empty input when the config sets no placeholder. */
const defaultPlaceholder = "10d"

/**
 * Options of {@link durationField}: a Payload `number` field config without `type`.
 *
 * `min` defaults to `0`. `min: null` allows negative durations.
 */
export type DurationFieldOptions = DistributiveOmit<NumberField, "type" | "min" | "max"> &
  FullyUndefinable<{
    /** Smallest allowed value in milliseconds, `null` for no bound. Defaults to `0`. */
    min: number | null
    /** Largest allowed value in milliseconds, `null` for no bound. Defaults to `null`. */
    max: number | null
  }>

/**
 * Builds a Payload `number` field edited as an `@cutticat/ms` duration.
 *
 * The database stores milliseconds, or an array of them with `hasMany`. The admin input
 * accepts strings such as `10d` or `1h 30m`, and the list view shows the same format.
 *
 * Validation runs on the server. Text that does not parse is rejected with Payload's
 * `validation:invalidInput`; `min` and `max` with Payload's own messages, the numbers shown as
 * durations. Then Payload's number validation, or `validate` from the options, checks the rest.
 * A draft save that Payload does not validate drops unparsed text instead.
 *
 * @param options - Number field config; `min` defaults to `0`.
 * @returns A number field with the duration input, list cell, and validation.
 * @example
 * ```typescript
 * durationField({ name: "timeoutMs", required: true })
 * durationField({ name: "offsetMs", min: null })
 * ```
 */
export function durationField({
  admin,
  hooks,
  max = null,
  min = 0,
  validate,
  ...field
  // Readonly, not DeepReadonly: on Payload's field config type it exceeds TypeScript's
  // instantiation depth
}: Readonly<DurationFieldOptions>): NumberField {
  return {
    ...field,
    ...(min == null ? {} : { min }),
    ...(max == null ? {} : { max }),
    type: "number",
    validate: createDurationValidation({
      // `validate` is typed for one `hasMany` variant; the value always matches the field's own
      validate: (validate as NumberFieldValidation | undefined) ?? null,
    }),
    hooks: {
      ...hooks,
      beforeChange: [dropUnparsedFromDraft, ...(hooks?.beforeChange ?? [])],
    },
    admin: {
      ...admin,
      placeholder: admin?.placeholder ?? defaultPlaceholder,
      components: {
        ...admin?.components,
        Cell: cellComponent,
        Field: fieldComponent,
      },
    },
  }
}
