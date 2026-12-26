// The scoring rules for a pod. No react-native imports, so `bun test` can run them.

export type Verdict = "again" | "maybe" | "no";

export const criteria = [
  { key: "punch", label: "Punchiness" },
  { key: "flavour", label: "Flavour" },
  { key: "smooth", label: "Smoothness" },
  { key: "aftertaste", label: "Aftertaste" },
] as const;

export type CriterionKey = (typeof criteria)[number]["key"];

/** How the pod was drunk. "White" is Ryan's name for with milk. */
export const categories = [
  { key: "espresso", label: "Espresso" },
  { key: "long-black", label: "Long black" },
  { key: "white", label: "White" },
  { key: "iced", label: "Iced" },
  { key: "decaf", label: "Decaf" },
] as const;

export type CategoryKey = (typeof categories)[number]["key"];

export function categoryLabel(key: CategoryKey | undefined): string | null {
  return categories.find((c) => c.key === key)?.label ?? null;
}

/** Each score is 1–10; 0 means not scored yet. */
export type Scores = Record<CriterionKey, number>;

export type Pod = {
  id: string;
  name: string;
  /** Unset on pods saved before categories existed, or when the person picks none. */
  category?: CategoryKey;
  scores: Scores;
  notes: string;
  verdict: Verdict;
  createdAt: number;
  /** A sample pod shown before Ryan adds his own. */
  example?: boolean;
};

export const verdictLabels: Record<Verdict, string> = { again: "Buy again", maybe: "Maybe", no: "Skip" };

export const emptyScores: Scores = { punch: 0, flavour: 0, smooth: 0, aftertaste: 0 };

/** The pod's score out of 10: the average of the things scored so far, to one decimal. Null until one is scored. */
export function overallScore(scores: Scores): number | null {
  const rated = criteria.map((c) => scores[c.key]).filter((v) => v > 0);
  if (rated.length === 0) return null;
  return Math.round((rated.reduce((sum, v) => sum + v, 0) / rated.length) * 10) / 10;
}

/** The starting answer to "buy again?", which the person can change: 7.5 and up yes, 5 and up maybe, below that skip. */
export function suggestVerdict(overall: number | null): Verdict {
  if (overall === null) return "maybe";
  if (overall >= 7.5) return "again";
  if (overall >= 5) return "maybe";
  return "no";
}

/** Best first; unscored pods last; ties keep the newest first. */
export function rankPods(pods: readonly Pod[]): Pod[] {
  return [...pods].sort((a, b) => {
    const sa = overallScore(a.scores) ?? -1;
    const sb = overallScore(b.scores) ?? -1;
    return sb - sa || b.createdAt - a.createdAt;
  });
}

/** Pods of one drink category ranked against each other only; "all" ranks every pod together. */
export function rankInCategory(pods: readonly Pod[], category: CategoryKey | "all"): Pod[] {
  return rankPods(category === "all" ? pods : pods.filter((p) => p.category === category));
}

export function formatScore(overall: number | null): string {
  return overall === null ? "–" : overall.toFixed(1);
}
