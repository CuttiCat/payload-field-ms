import { type FieldHookArgs, type NumberFieldValidation, validations } from "payload"
import { ms } from "@cutticat/ms"
import type { FullyUndefinable } from "@cutticat/types"
import { isDuration } from "./internal/durations.ts"

/** Options of {@link createDurationValidation}. */
export type CreateDurationValidationOptions = FullyUndefinable<{
  /**
   * Validation to run after the duration checks, `null` for Payload's number validation.
   * Defaults to `null`.
   */
  validate: NumberFieldValidation | null
}>

/**
 * Validation of a duration field: what {@link durationField} sets as `validate`. Checks every
 * item of the value against the field's `min` and `max`, then hands over to the number
 * validation. Use it for a number field built by hand with the duration input, together with
 * {@link dropUnparsedFromDraft}.
 *
 * An item that is not a finite number, such as text that did not parse, is rejected with
 * Payload's `validation:invalidInput`; `min` and `max` with Payload's own messages, the numbers
 * shown as durations.
 *
 * @param options - The validation to run next.
 * @returns A Payload number field validation.
 * @example
 * ```typescript
 * const field: NumberField = {
 *   name: "timeoutMs",
 *   type: "number",
 *   min: 0,
 *   validate: createDurationValidation(),
 *   hooks: { beforeChange: [dropUnparsedFromDraft] },
 *   admin: { components: { Field: "@cutticat/payload-field-ms/client#DurationField" } },
 * }
 * ```
 */
export function createDurationValidation({
  validate = null,
}: Readonly<CreateDurationValidationOptions> = {}): NumberFieldValidation {
  return (value, args) => {
    // Payload passes the field config in the arguments
    const {
      max,
      min,
      req: { t },
    } = args
    const label = t("general:value")

    for (const item of itemsToCheck(value)) {
      if (!isDuration(item)) {
        return t("validation:invalidInput")
      }

      if (typeof min === "number" && item < min) {
        return t("validation:lessThanMin", { label, min: ms(min), value: ms(item) })
      }

      if (typeof max === "number" && item > max) {
        return t("validation:greaterThanMax", { label, max: ms(max), value: ms(item) })
      }
    }

    const next = validate ?? (validations.number as NumberFieldValidation)

    return next(value, args)
  }

  // Helpers

  /**
   * Items of a value as Payload hands it over, unparsed and malformed ones included.
   *
   * @param value - A single value, an array of them with `hasMany`, or empty.
   * @returns The items to check.
   */
  function itemsToCheck(value: unknown): unknown[] {
    if (Array.isArray(value)) return value

    return value == null ? [] : [value]
  }
}

/**
 * `beforeChange` hook that keeps unparsed text out of the database on a draft save that Payload
 * does not validate: the item is dropped, a single value keeps what was saved before. With
 * `versions.drafts.validate` the hook leaves the value to the validation. {@link durationField}
 * adds it; a field built by hand with the duration input needs it too.
 *
 * @param args - Payload field hook arguments.
 * @returns The value to save.
 */
export function dropUnparsedFromDraft({
  collection,
  data,
  global,
  previousValue,
  value,
}: FieldHookArgs): unknown {
  if (data?._status !== "draft" || validatesDrafts()) return value
  if (Array.isArray(value)) return value.filter(isDuration)

  return value == null || isDuration(value) ? value : (previousValue ?? null)

  // Helpers

  /**
   * Whether Payload validates a draft save of this document, as `versions.drafts.validate` sets.
   *
   * @returns `true` when draft saves are validated.
   */
  function validatesDrafts(): boolean {
    const versions = (collection ?? global)?.versions
    const drafts = typeof versions === "object" ? versions.drafts : undefined

    return typeof drafts === "object" && drafts.validate === true
  }
}
