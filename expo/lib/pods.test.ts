import { expect, test } from "bun:test";

import { emptyScores, overallScore, rankPods, suggestVerdict, type Pod } from "./pods";

const pod = (id: string, punch: number, flavour: number, createdAt = 0): Pod => ({
  id,
  name: id,
  scores: { ...emptyScores, punch, flavour },
  notes: "",
  verdict: "maybe",
  createdAt,
});

test("a pod's score is the average of what was scored, out of 10", () => {
  expect(overallScore({ punch: 9, flavour: 8, smooth: 7, aftertaste: 7 })).toBe(7.8);
  expect(overallScore({ ...emptyScores, punch: 9, flavour: 6 })).toBe(7.5);
  expect(overallScore(emptyScores)).toBeNull();
});

test("the buy-again suggestion follows the score", () => {
  expect(suggestVerdict(7.5)).toBe("again");
  expect(suggestVerdict(7.4)).toBe("maybe");
  expect(suggestVerdict(5)).toBe("maybe");
  expect(suggestVerdict(4.9)).toBe("no");
});

test("pods stack up best first, unscored last", () => {
  const ranked = rankPods([pod("low", 3, 4), pod("unscored", 0, 0), pod("high", 9, 9)]);
  expect(ranked.map((p) => p.id)).toEqual(["high", "low", "unscored"]);
});
