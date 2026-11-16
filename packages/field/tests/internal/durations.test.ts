import assert from "node:assert/strict"
import { test } from "node:test"
import { isDuration, itemsOf, textsMatch, textsOf, valueOfText } from "#/internal/durations.ts"

const day = 86_400_000

test("valueOfText reads @cutticat/ms text", () => {
  assert.equal(valueOfText("10d"), 10 * day)
  assert.equal(valueOfText(" 1h 30m "), 5_400_000)
  assert.equal(valueOfText("-2h"), -7_200_000)
  assert.equal(valueOfText("1.5h"), 5_400_000)
})

test("valueOfText rounds to whole milliseconds, as they are shown", () => {
  assert.equal(valueOfText("0.4ms"), 0)
  assert.equal(valueOfText("1.6ms"), 2)
  assert.ok(Object.is(valueOfText("-0.4ms"), 0))
  assert.deepEqual(textsOf(valueOfText("1.0007s")), ["1s 1ms"])
})

test("valueOfText keeps text it cannot read, and empty text is null", () => {
  assert.deepEqual(valueOfText("5 мин"), { text: "5 мин" })
  assert.equal(valueOfText(""), null)
  assert.equal(valueOfText("   "), null)
})

test("valueOfText keeps a number too large to show as text", () => {
  assert.deepEqual(valueOfText("1e400"), { text: "1e400" })
})

test("isDuration accepts finite numbers only", () => {
  assert.equal(isDuration(day), true)
  assert.equal(isDuration(-1), true)
  assert.equal(isDuration(Number.NaN), false)
  assert.equal(isDuration(Number.NEGATIVE_INFINITY), false)
  assert.equal(isDuration("1"), false)
})

test("itemsOf reads a field value as a list of items", () => {
  assert.deepEqual(itemsOf(5), [5])
  assert.deepEqual(itemsOf([Number.NaN, 2]), [2])
  assert.deepEqual(itemsOf([1, { text: "soon" }, "x"]), [1, { text: "soon" }])
  assert.deepEqual(itemsOf(null), [])
  assert.deepEqual(itemsOf(undefined), [])
})

test("textsOf shows durations in the short form and unparsed text as typed", () => {
  assert.deepEqual(textsOf([day, { text: "soon" }, 10 * day]), ["1d", "soon", "1w 3d"])
  assert.deepEqual(textsOf(null), [])
  // A stored `NaN` does not break the input or the cell
  assert.deepEqual(textsOf(Number.NaN), [])
})

test("textsMatch tells whether texts on screen already give the value", () => {
  assert.equal(textsMatch(["24h"], day), true)
  assert.equal(textsMatch(["soon"], { text: "soon" }), true)
  assert.equal(textsMatch(["soon"], { text: "later" }), false)
  assert.equal(textsMatch([""], null), true)
  assert.equal(textsMatch(["1d"], 2 * day), false)
  assert.equal(textsMatch(["1d", "2d"], [day, 2 * day]), true)
  assert.equal(textsMatch(["1d"], [day, 2 * day]), false)
})
