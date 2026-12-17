import test from "node:test";
import assert from "node:assert/strict";
import { nextModalTabIndex } from "../src/journey/focus.ts";

test("modal wraps through every candidate in both directions for 20 cycles", () => {
  for (const count of [1, 2, 3, 5, 12]) for (const reverse of [false, true]) {
    let index = 0;
    for (let cycle = 0; cycle < 20; cycle++) {
      const visited = new Set();
      for (let step = 0; step < count; step++) {
        index = nextModalTabIndex(count, index, reverse);
        assert.ok(index >= 0 && index < count);
        visited.add(index);
      }
      assert.equal(visited.size, count);
      assert.equal(index, 0);
    }
  }
});
test("programmatic checkpoint anchors forward and reverse traversal", () => {
  for (let before = 0; before <= 5; before++) {
    assert.equal(nextModalTabIndex(5, -1, false, before), before % 5);
    assert.equal(nextModalTabIndex(5, -1, true, before), (before + 4) % 5);
  }
});
test("empty, invalid or removed candidates recover deterministically", () => {
  for (const count of [0, -1, 1.5, NaN]) assert.equal(nextModalTabIndex(count, 0, false), null);
  for (const index of [-1, 5, NaN, 1.5]) {
    assert.equal(nextModalTabIndex(5, index, false), 0);
    assert.equal(nextModalTabIndex(5, index, true), 4);
  }
  assert.equal(nextModalTabIndex(1, 0, true), 0);
  assert.equal(nextModalTabIndex(5, -1, false, 99), 0);
});
