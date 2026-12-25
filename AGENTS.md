# Pod Notes

- The app is a phone app under `expo/` with no backend: pods are kept on the device through `expo/lib/pod-store.ts`, because Ryan chose device-only saving.
- Scoring rules (overall score, buy-again suggestion, ranking) live in `expo/lib/pods.ts` with tests beside them, so screens never recompute them.
