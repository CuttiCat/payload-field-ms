import { ms } from "@cutticat/ms"

/**
 * Text the user typed that does not parse. It stays in the form value so the server rejects
 * the save. An object, not a string: Payload turns a string in a single number field into a
 * number with `parseFloat` before validation, so `5 мин` would be saved as `5`.
 */
export type UnparsedDuration = { text: string }

/** One item of a duration field value: milliseconds, or unparsed text. */
export type DurationItem = number | UnparsedDuration

/**
 * Field value for typed text.
 *
 * @param text - Input text, such as `10d` or `1h 30m`.
 * @returns Whole milliseconds; `null` for empty text; `{ text }` when `@cutticat/ms` cannot
 * parse it.
 */
export function valueOfText(text: string): DurationItem | null {
  // `ms` reads blank text as `0`; here it is no value
  if (text.trim() === "") return null

  try {
    // `ms` keeps a fraction such as `0.5ms`, but formats only whole milliseconds, so the input
    // would show another number after a reload. `|| 0` turns `-0` into `0`
    const value = Math.round(ms(text)) || 0

    // Such as `1e400`, which reads as `Infinity`
    return Number.isFinite(value) ? value : { text }
  } catch {
    return { text }
  }
}

/**
 * Whether an item is a duration that can be saved and shown.
 *
 * @param item - Any value.
 * @returns `true` for a finite number.
 */
export function isDuration(item: unknown): item is number {
  return typeof item === "number" && Number.isFinite(item)
}

/**
 * Whether an item is unparsed text.
 *
 * @param item - Any value.
 * @returns `true` for `{ text: string }`.
 */
export function isUnparsed(item: unknown): item is UnparsedDuration {
  return item != null && typeof item === "object" && "text" in item && typeof item.text === "string"
}

/**
 * Items of a field value as a list.
 *
 * @param value - A single value, an array of them with `hasMany`, or empty.
 * @returns Durations and unparsed texts in order; anything else, `NaN` included, is skipped.
 */
export function itemsOf(value: unknown): DurationItem[] {
  return (Array.isArray(value) ? value : [value]).filter(
    item => isDuration(item) || isUnparsed(item)
  )
}

/**
 * Texts the input and the list show for a field value.
 *
 * @param value - Field value.
 * @returns Durations in the `@cutticat/ms` short form, and unparsed texts as typed.
 */
export function textsOf(value: unknown): string[] {
  return itemsOf(value).map(item => (typeof item === "number" ? ms(item) : item.text))
}

/**
 * Whether texts on screen already give a field value, so a re-render does not replace what
 * the user is typing.
 *
 * @param texts - Texts on screen; empty ones are skipped.
 * @param value - Field value.
 * @returns `true` when the texts parse to the same items in the same order.
 */
export function textsMatch(texts: readonly string[], value: unknown): boolean {
  const typed = texts.flatMap(text => valueOfText(text) ?? [])
  const items = itemsOf(value)

  return typed.length === items.length && typed.every((item, index) => sameItem(item, items[index]))

  // Helpers

  /**
   * Whether two items are equal: the same number, or the same unparsed text.
   *
   * @param a - First item.
   * @param b - Second item.
   * @returns `true` when equal.
   */
  function sameItem(a: DurationItem, b: DurationItem | undefined): boolean {
    return typeof a === "number" ? a === b : isUnparsed(b) && a.text === b.text
  }
}
