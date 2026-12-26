import { expect, test } from "bun:test";

import { emptyScores, overallScore, rankInCategory, rankPods, suggestVerdict, type Pod } from "./pods";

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

test("picking a drink ranks only that drink's pods against each other", () => {
  const pods: Pod[] = [
    { ...pod("espresso-low", 5, 5), category: "espresso" },
    { ...pod("white-best", 9, 9), category: "white" },
    { ...pod("espresso-high", 8, 8), category: "espresso" },
    pod("untagged", 10, 10),
  ];
  expect(rankInCategory(pods, "espresso").map((p) => p.id)).toEqual(["espresso-high", "espresso-low"]);
  expect(rankInCategory(pods, "all").map((p) => p.id)).toEqual(["untagged", "white-best", "espresso-high", "espresso-low"]);
});
