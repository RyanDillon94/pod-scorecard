import { expect, test } from "bun:test";

import { exportBackup, mergeBackup, parseBackup } from "./backup";
import { emptyScores, type Pod } from "./pods";

const pod = (id: string, extra: Partial<Pod> = {}): Pod => ({
  id,
  name: id,
  scores: { ...emptyScores, punch: 8 },
  notes: "",
  verdict: "again",
  createdAt: 1,
  ...extra,
});

test("a backup brings back the person's own pods exactly, without the examples", () => {
  const mine = pod("mine", { category: "white", notes: "Nice with milk" });
  const restored = parseBackup(exportBackup([mine, pod("sample", { example: true })]));
  expect(restored).toEqual([mine]);
});

test("text that is not a Pod Notes backup is refused", () => {
  expect(parseBackup("hello")).toBeNull();
  expect(parseBackup('{"pods":[]}')).toBeNull();
});

test("restoring keeps the pods already on the device", () => {
  const merged = mergeBackup([pod("a", { notes: "new" }), pod("b")], [pod("a", { notes: "old" }), pod("c")]);
  expect(merged.map((p) => p.id).sort()).toEqual(["a", "b", "c"]);
  expect(merged.find((p) => p.id === "a")?.notes).toBe("old");
});
