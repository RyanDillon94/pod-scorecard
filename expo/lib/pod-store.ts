import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { suggestVerdict, overallScore, type CategoryKey, type Pod, type Scores } from "./pods";

const KEY = "pod-notes/pods/v1";
const DAY = 24 * 60 * 60 * 1000;

function example(id: string, name: string, category: CategoryKey, scores: Scores, notes: string, daysAgo: number): Pod {
  return {
    id,
    name,
    category,
    scores,
    notes,
    verdict: suggestVerdict(overallScore(scores)),
    createdAt: Date.now() - daysAgo * DAY,
    example: true,
  };
}

function examples(): Pod[] {
  return [
    example("ex-1", "Dark Roast Intenso", "espresso", { punch: 9, flavour: 8, smooth: 7, aftertaste: 8 }, "Proper kick. Cocoa and a bit of smoke. Best first thing.", 2),
    example("ex-2", "Colombia Single Origin", "long-black", { punch: 6, flavour: 9, smooth: 8, aftertaste: 7 }, "Fruity and bright. Good black.", 5),
    example("ex-3", "Morning Ristretto", "espresso", { punch: 8, flavour: 6, smooth: 5, aftertaste: 6 }, "Strong but a little bitter at the end.", 9),
    example("ex-4", "Hazelnut Lungo", "white", { punch: 4, flavour: 6, smooth: 7, aftertaste: 5 }, "Sweet smell, thin in a big mug.", 12),
    example("ex-5", "Decaf Espresso", "decaf", { punch: 3, flavour: 4, smooth: 6, aftertaste: 3 }, "Flat. Not worth the drawer space.", 16),
  ];
}

// Shown on the first frame, while the phone reads what was saved.
let pods: Pod[] = examples();
let loaded = false;
const listeners = new Set<() => void>();

function set(next: Pod[]) {
  pods = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved)) pods = saved;
    }
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    listeners.forEach((l) => l());
  });

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePods(): Pod[] {
  return useSyncExternalStore(subscribe, () => pods, () => pods);
}

export function isLoaded() {
  return loaded;
}

export function newPodId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function savePod(pod: Pod) {
  const exists = pods.some((p) => p.id === pod.id);
  set(exists ? pods.map((p) => (p.id === pod.id ? pod : p)) : [pod, ...pods]);
}

export function deletePod(id: string) {
  set(pods.filter((p) => p.id !== id));
}

export function restorePods(previous: Pod[]) {
  set(previous);
}

export function clearExamples() {
  set(pods.filter((p) => !p.example));
}

export function currentPods() {
  return pods;
}
