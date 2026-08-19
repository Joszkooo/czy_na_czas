import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { removeById } from "./excuses.ts";
import type { Excuse } from "./excuses.ts";

function excuse(id: string): Excuse {
  return { id, text: `wymówka ${id}`, author: "Anonim", day: "2026-08-19", createdAt: "2026-08-19T10:00:00.000Z" };
}

describe("removeById", () => {
  test("usuwa wskazany wpis i zostawia resztę", () => {
    const list = [excuse("a"), excuse("b"), excuse("c")];
    const result = removeById(list, "b");
    assert.equal(result.removed, true);
    assert.deepEqual(result.excuses.map((e) => e.id), ["a", "c"]);
  });

  test("nieistniejące id nic nie zmienia", () => {
    const list = [excuse("a"), excuse("b")];
    const result = removeById(list, "zzz");
    assert.equal(result.removed, false);
    assert.deepEqual(result.excuses.map((e) => e.id), ["a", "b"]);
  });

  test("pusta lista zwraca removed=false", () => {
    const result = removeById([], "a");
    assert.equal(result.removed, false);
    assert.deepEqual(result.excuses, []);
  });

  test("nie mutuje wejściowej tablicy", () => {
    const list = [excuse("a"), excuse("b")];
    removeById(list, "a");
    assert.equal(list.length, 2);
  });
});
