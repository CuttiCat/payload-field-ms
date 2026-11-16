import assert from "node:assert/strict"
import { test } from "node:test"
import { chipOf, textOfChip } from "@/internal/chips.js"

test("chipOf carries the text and a key unique by position", () => {
  const first = chipOf("1d", 0)
  const second = chipOf("1d", 1)

  assert.equal(first.label, "1d")
  assert.notEqual(first.id, second.id)
  assert.equal(String(first.value), first.id)
  // Text and position cannot add up to another chip's key
  assert.notEqual(chipOf("a1", 0).id, chipOf("a", 10).id)
})

test("textOfChip reads rendered chips and new or edited ones", () => {
  assert.equal(textOfChip(chipOf("1h 30m", 0)), "1h 30m")
  assert.equal(textOfChip({ value: "90m" }), "90m")
})
