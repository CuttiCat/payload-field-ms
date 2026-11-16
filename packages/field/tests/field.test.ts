import assert from "node:assert/strict"
import { test } from "node:test"
import type { FieldHook } from "payload"
import { type DurationFieldOptions, durationField } from "#/field.ts"

const day = 86_400_000

test("durationField builds a number field with the duration input and cell", () => {
  const field = durationField({ name: "timeoutMs", required: true, label: "Timeout" })

  assert.equal(field.type, "number")
  assert.equal(field.name, "timeoutMs")
  assert.equal(field.required, true)
  assert.equal(field.admin?.components?.Field, "@cutticat/payload-field-ms/client#DurationField")
  assert.equal(field.admin?.components?.Cell, "@cutticat/payload-field-ms/client#DurationCell")
})

test("durationField sets min to 0 by default, and min: null removes it", () => {
  assert.equal(durationField({ name: "timeoutMs" }).min, 0)
  assert.equal(durationField({ name: "timeoutMs", min: undefined }).min, 0)
  assert.equal(durationField({ name: "timeoutMs", min: 60_000 }).min, 60_000)
  assert.equal("min" in durationField({ name: "offsetMs", min: null }), false)
  assert.equal("max" in durationField({ name: "offsetMs", max: undefined }), false)
})

test("durationField shows the syntax as the placeholder unless the config sets one", () => {
  assert.equal(durationField({ name: "timeoutMs" }).admin?.placeholder, "10d")
  assert.equal(
    durationField({ name: "timeoutMs", admin: { placeholder: "1h" } }).admin?.placeholder,
    "1h"
  )
})

test("durationField passes admin config, hooks, and hasMany through", () => {
  const hook: FieldHook = ({ value }) => value
  const field = durationField({
    name: "remindersMs",
    hasMany: true,
    maxRows: 4,
    admin: { description: "Before the event.", width: "50%" },
    hooks: { beforeChange: [hook], afterRead: [hook] },
  })

  assert.equal(field.hasMany, true)
  assert.equal(field.maxRows, 4)
  assert.equal(field.admin?.description, "Before the event.")
  assert.equal(field.admin?.width, "50%")
  assert.equal(field.hooks?.beforeChange?.at(-1), hook)
  assert.deepEqual(field.hooks?.afterRead, [hook])
})

/**
 * Runs the field's validation the way Payload does: the field config spread into the
 * arguments, Payload's message keys instead of messages.
 *
 * @param options - Field options.
 * @returns A function that validates one value.
 */
function validationOf(options: DurationFieldOptions) {
  const field = durationField(options)
  const t = (key: string, vars?: Record<string, unknown>) =>
    vars == null ? key : `${key} ${JSON.stringify(vars)}`

  return (value: unknown) =>
    // biome-ignore lint/suspicious/noExplicitAny: Payload's validation arguments, reduced to what is read
    (field.validate as any)(value, { ...field, req: { t } })
}

test("durationField validation rejects text that did not parse", () => {
  const unparsed = { text: "5 мин" }

  assert.equal(validationOf({ name: "timeoutMs" })(unparsed), "validation:invalidInput")
  assert.equal(
    validationOf({ name: "x", hasMany: true })([day, unparsed]),
    "validation:invalidInput"
  )
})

test("durationField validation shows bounds as durations", () => {
  const validate = validationOf({ name: "timeoutMs", max: day })

  assert.equal(
    validate(-7_200_000),
    'validation:lessThanMin {"label":"general:value","min":"0ms","value":"-2h"}'
  )
  assert.equal(
    validate(2 * day),
    'validation:greaterThanMax {"label":"general:value","max":"1d","value":"2d"}'
  )
})

test("durationField validation hands the rest to Payload's number validation", () => {
  assert.equal(validationOf({ name: "timeoutMs", required: true })(3_600_000), true)
  assert.equal(validationOf({ name: "timeoutMs", required: true })(null), "validation:required")
  assert.equal(validationOf({ name: "offsetMs", min: null })(-7_200_000), true)
  assert.match(
    validationOf({ name: "x", hasMany: true, maxRows: 1 })([day, day]),
    /^validation:requiresNoMoreThan/
  )
})

test("durationField runs a custom validate after the duration checks", () => {
  const options = { name: "timeoutMs", validate: () => "custom" }

  assert.equal(validationOf(options)({ text: "soon" }), "validation:invalidInput")
  assert.equal(validationOf(options)(1000), "custom")
})

test("durationField drops unparsed text on a draft save Payload does not validate", () => {
  const field = durationField({ name: "timeoutMs" })
  const many = durationField({ name: "remindersMs", hasMany: true })
  const run = (
    hooks: typeof field.hooks,
    data: object,
    value: unknown,
    previousValue?: unknown
  ) => {
    const hook = hooks?.beforeChange?.[0]
    assert.ok(hook)
    // biome-ignore lint/suspicious/noExplicitAny: Payload's hook arguments, reduced to what is read
    return (hook as any)({ data, previousValue, value })
  }
  const draft = { _status: "draft" }

  assert.equal(run(field.hooks, draft, { text: "soon" }, day), day)
  assert.equal(run(field.hooks, draft, { text: "soon" }), null)
  assert.deepEqual(run(many.hooks, draft, [day, { text: "soon" }]), [day])
  assert.deepEqual(run(field.hooks, { _status: "published" }, { text: "soon" }), { text: "soon" })
})
