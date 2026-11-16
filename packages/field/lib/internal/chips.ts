import type { Option } from "@payloadcms/ui/elements/ReactSelect"

/**
 * A chip for one text in the shape Payload's text input renders. The index keeps keys unique
 * when two chips read the same.
 *
 * @param text - Chip text.
 * @param index - Position in the list.
 * @returns A react-select option.
 */
export function chipOf(text: string, index: number): Option {
  const key = `${index}:${text}`
  return { id: key, label: text, value: { toString: () => key, value: text } }
}

/**
 * Text of a chip. Payload's input hands back chips it rendered as `{ value }` objects, and new
 * or edited chips as plain strings.
 *
 * @param option - Option from the input.
 * @returns The chip text.
 */
export function textOfChip(option: Option): string {
  const { value } = option
  const isWrapped = value != null && typeof value === "object" && "value" in value

  return String(isWrapped ? value.value : value)
}
