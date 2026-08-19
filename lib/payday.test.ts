import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { effectivePayday, getVerdict } from "./payday.ts";

describe("effectivePayday", () => {
  test("zwykły dzień roboczy zostaje bez zmian", () => {
    // 2026-08-10 to poniedziałek
    assert.equal(effectivePayday("2026-08-19", 10), "2026-08-10");
  });

  test("sobota cofa się na piątek", () => {
    // 2026-05-10 to niedziela -> piątek 2026-05-08
    assert.equal(effectivePayday("2026-05-20", 10), "2026-05-08");
  });

  test("święto cofa się na poprzedni dzień roboczy", () => {
    // 2026-11-11 (Święto Niepodległości, środa) -> wtorek 2026-11-10
    assert.equal(effectivePayday("2026-11-20", 11), "2026-11-10");
  });

  test("dzień wypłaty poza długością miesiąca jest przycinany", () => {
    // luty 2026 ma 28 dni; 31 -> 28.02 (sobota) -> piątek 27.02
    assert.equal(effectivePayday("2026-02-15", 31), "2026-02-27");
  });
});

describe("getVerdict", () => {
  const noConfirm = {};

  test("potwierdzenie na dziś wygrywa ze wszystkim", () => {
    const v = getVerdict("2026-08-19", 10, { "2026-08-19": true });
    assert.equal(v.kind, "paid");
  });

  test("potwierdzenie z innego dnia nie liczy się dzisiaj", () => {
    const v = getVerdict("2026-08-19", 10, { "2026-08-18": true });
    assert.equal(v.kind, "late");
  });

  test("dzień wypłaty bez potwierdzenia = due-today", () => {
    const v = getVerdict("2026-08-10", 10, noConfirm);
    assert.equal(v.kind, "due-today");
  });

  test("po terminie liczy dni zwłoki", () => {
    const v = getVerdict("2026-08-19", 10, noConfirm);
    assert.deepEqual(v, { kind: "late", days: 9, payday: "2026-08-10" });
  });

  test("przed terminem liczy dni do wypłaty", () => {
    const v = getVerdict("2026-08-04", 10, noConfirm);
    assert.deepEqual(v, { kind: "upcoming", days: 6, payday: "2026-08-10" });
  });

  test("na początku miesiąca odlicza do wypłaty w tym miesiącu", () => {
    const v = getVerdict("2026-09-01", 10, noConfirm);
    assert.equal(v.kind, "upcoming");
    assert.equal(v.payday, "2026-09-10");
  });
});
