import test from "node:test"
import assert from "node:assert/strict"

const CONDITION_LABELS = {
  like_new: "Like New",
  good: "Good",
}

function getConditionLabel(condition) {
  return CONDITION_LABELS[condition] ?? condition
}

test("maps condition codes to labels", () => {
  assert.equal(getConditionLabel("like_new"), "Like New")
  assert.equal(getConditionLabel("good"), "Good")
})
