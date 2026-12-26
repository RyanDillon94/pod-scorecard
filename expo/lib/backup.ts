// Turning pods into a backup and back. No react-native imports, so `bun test` can run it.

import { categories, criteria, emptyScores, overallScore, suggestVerdict, type Pod, type Scores, type Verdict } from "./pods";

const APP = "pod-notes";
const verdicts: Verdict[] = ["again", "maybe", "no"];

/** The person's own pods as backup text. Example pods are left out. */
export function exportBackup(pods: readonly Pod[], now = Date.now()): string {
  return JSON.stringify({ app: APP, version: 1, exportedAt: new Date(now).toISOString(), pods: pods.filter((p) => !p.example) }, null, 2);
}

function readPod(raw: unknown): Pod | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || !r.id || typeof r.name !== "string" || !r.name.trim()) return null;
  const rawScores = typeof r.scores === "object" && r.scores !== null ? (r.scores as Record<string, unknown>) : {};
  const scores: Scores = { ...emptyScores };
  for (const c of criteria) {
    const v = rawScores[c.key];
    if (typeof v === "number" && Number.isFinite(v)) scores[c.key] = Math.min(10, Math.max(0, Math.round(v)));
  }
  return {
    id: r.id,
    name: r.name.trim(),
    category: categories.find((c) => c.key === r.category)?.key,
    scores,
    notes: typeof r.notes === "string" ? r.notes : "",
    verdict: verdicts.find((v) => v === r.verdict) ?? suggestVerdict(overallScore(scores)),
    createdAt: typeof r.createdAt === "number" && Number.isFinite(r.createdAt) ? r.createdAt : Date.now(),
  };
}

/** The pods in a backup, or null when the text is not a Pod Notes backup. */
export function parseBackup(text: string): Pod[] | null {
  let data: unknown;
  try {
    data = JSON.parse(text.trim());
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;
  if (d.app !== APP || !Array.isArray(d.pods)) return null;
  return d.pods.map(readPod).filter((p): p is Pod => p !== null);
}

/** Restoring never deletes: a backed-up pod replaces the same pod on the device, and the rest are added. */
export function mergeBackup(current: readonly Pod[], backup: readonly Pod[]): Pod[] {
  const ids = new Set(backup.map((p) => p.id));
  return [...backup, ...current.filter((p) => !ids.has(p.id))];
}
