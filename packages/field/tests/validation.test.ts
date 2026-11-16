import assert from "node:assert/strict"
import { test } from "node:test"
import type { NumberFieldValidation } from "payload"
import { createDurationValidation, dropUnparsedFromDraft } from "#/validation.ts"

const day = 86_400_000

/** Runs a validation with only what it reads from Payload's arguments. */
function run(validate: NumberFieldValidation, value: unknown, field: object = {}) {
  const t = (key: string, vars?: Record<string, unknown>) =>
    vars == null ? key : `${key} ${JSON.stringify(vars)}`

  // biome-ignore lint/suspicious/noExplicitAny: Payload's validation arguments, reduced to what is read
  return (validate as any)(value, { ...field, req: { t } })
}

/** Runs the hook with only what it reads from Payload's arguments. */
function hook(args: object) {
  // biome-ignore lint/suspicious/noExplicitAny: Payload's hook arguments, reduced to what is read
  return (dropUnparsedFromDraft as any)(args)
}

test("createDurationValidation takes the bounds from the field config", () => {
  const validate = createDurationValidation()

  assert.equal(run(validate, -day), true)
  assert.match(run(validate, 3, { min: 5 }), /^validation:lessThanMin.*"min":"5ms"/)
  assert.match(run(validate, 2 * day, { max: day }), /^validation:greaterThanMax.*"max":"1d"/)
})

test("createDurationValidation rejects anything but a finite number", () => {
  const validate = createDurationValidation()

  assert.equal(run(validate, { text: "soon" }), "validation:invalidInput")
  assert.equal(run(validate, Number.NaN), "validation:invalidInput")
  assert.equal(run(validate, Number.POSITIVE_INFINITY), "validation:invalidInput")
  assert.equal(run(validate, [day, "-5000"], { hasMany: true }), "validation:invalidInput")
  assert.equal(run(validate, null), true)
})

test("createDurationValidation runs the given validation next", () => {
  const validate = createDurationValidation({ validate: () => "custom" })

  assert.equal(run(validate, day), "custom")
  assert.equal(run(validate, { text: "soon" }), "validation:invalidInput")
})

test("dropUnparsedFromDraft drops what does not parse on a draft save", () => {
  const draft = { _status: "draft" }

  assert.equal(hook({ data: draft, previousValue: day, value: { text: "x" } }), day)
  assert.equal(hook({ data: draft, value: Number.NaN }), null)
  assert.deepEqual(hook({ data: draft, value: [day, "1", { text: "x" }] }), [day])
  assert.equal(hook({ data: draft, value: null }), null)
})

test("dropUnparsedFromDraft leaves the value to validation otherwise", () => {
  const unparsed = { text: "x" }
  const validated = { versions: { drafts: { validate: true } } }

  assert.equal(hook({ data: {}, value: unparsed }), unparsed)
  assert.equal(
    hook({ collection: validated, data: { _status: "draft" }, value: unparsed }),
    unparsed
  )
  assert.equal(hook({ global: validated, data: { _status: "draft" }, value: unparsed }), unparsed)
})
