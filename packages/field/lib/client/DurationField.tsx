"use client"

import { TextInput, type TextInputProps, useField } from "@payloadcms/ui"
import type { Option } from "@payloadcms/ui/elements/ReactSelect"
import { mergeFieldStyles } from "@payloadcms/ui/shared"
import type { NumberFieldClientComponent } from "payload"
import { type ChangeEvent, useCallback, useEffect, useMemo, useState } from "react"
import { omitUndefined } from "@cutticat/objects"
import { chipOf, textOfChip } from "../internal/chips.ts"
import { type DurationItem, textsMatch, textsOf, valueOfText } from "../internal/durations.ts"

/**
 * Form value: milliseconds, an array of them with `hasMany`, or `null` when empty. Text that
 * does not parse stays in it as `{ text }` until the server rejects it.
 */
type DurationValue = DurationItem | DurationItem[] | null

/**
 * Admin input of {@link durationField}: Payload's text input over a number field.
 *
 * One value is a text box, `hasMany` is a list of chips. Text that does not parse stays in
 * the input and in the form value, and the field's server validation rejects it.
 *
 * @param props - Payload number field client props.
 * @returns The field.
 */
export const DurationField: NumberFieldClientComponent = ({
  field,
  onChange: onChangeFromProps,
  path: pathFromProps,
  readOnly,
}) => {
  // State

  const {
    admin: { className, description, placeholder, readOnly: readOnlyFromConfig } = {},
    hasMany = false,
    label,
    localized,
    required,
  } = field
  const maxRows = "maxRows" in field ? field.maxRows : undefined

  const {
    customComponents: { AfterInput, BeforeInput, Description, Error: ErrorComponent, Label } = {},
    disabled,
    path,
    setValue,
    showError,
    value,
  } = useField<DurationValue>({ potentiallyStalePath: pathFromProps })

  // Payload hands a custom input only the parent's and the access read-only, not `admin.readOnly`
  const isReadOnly = readOnly || disabled || readOnlyFromConfig === true

  // What the user sees
  const [texts, setTexts] = useState(() => textsOf(value))
  const style = useMemo(() => mergeFieldStyles(field), [field])

  // Effects

  // Show a value set elsewhere (load, reset, another tab), but keep what the user is typing
  useEffect(() => {
    setTexts(current => (textsMatch(current, value) ? current : textsOf(value)))
  }, [value])

  // Handlers

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = valueOfText(event.target.value)

      setTexts([event.target.value])
      setValue(next)

      // Payload types `onChange` for a number only, so empty and unparsed text do not call it
      if (typeof next === "number") onChangeFromProps?.(next)
    },
    [onChangeFromProps, setValue]
  )

  // Payload's `hasMany` number input does not call `onChange` either
  const handleManyChange = useCallback(
    (selected: Option | Option[] | null) => {
      if (isReadOnly) return

      const nextTexts = (Array.isArray(selected) ? selected : selected == null ? [] : [selected])
        .map(textOfChip)
        .filter(text => text.trim() !== "")

      setTexts(nextTexts)
      setValue(nextTexts.flatMap(text => valueOfText(text) ?? []))
    },
    [isReadOnly, setValue]
  )

  // Render

  const shared = omitUndefined({
    AfterInput,
    BeforeInput,
    className,
    Description,
    description,
    Error: ErrorComponent,
    Label,
    label,
    localized,
    path,
    // Payload types the number field placeholder loosely; it is a string or a locale map
    placeholder: placeholder as TextInputProps["placeholder"],
    readOnly: isReadOnly,
    required,
    showError,
    style,
  })

  if (!hasMany) return <TextInput {...shared} onChange={handleChange} value={texts[0] ?? ""} />

  return (
    <TextInput
      {...shared}
      hasMany
      {...omitUndefined({ maxRows })}
      onChange={handleManyChange}
      // Payload's input counts `value` against `maxRows`; its type is for a single text
      value={texts as unknown as string}
      valueToRender={texts.map(chipOf)}
    />
  )
}
