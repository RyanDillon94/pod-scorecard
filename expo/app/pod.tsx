import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Chip } from "@/components/ui/Chip";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { RatingInput, ratingGlyphs } from "@/components/ui/RatingInput";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { currentPods, deletePod, newPodId, restorePods, savePod, usePods } from "@/lib/pod-store";
import {
  categories,
  categoryLabel,
  criteria,
  emptyScores,
  formatScore,
  overallScore,
  rankInCategory,
  suggestVerdict,
  verdictLabels,
  type CategoryKey,
  type Scores,
  type Verdict,
} from "@/lib/pods";
import { useThemeColors } from "@/lib/theme";

const verdictOptions: { label: string; value: Verdict }[] = [
  { label: verdictLabels.again, value: "again" },
  { label: verdictLabels.maybe, value: "maybe" },
  { label: verdictLabels.no, value: "no" },
];

export default function PodScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = usePods().find((p) => p.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [category, setCategory] = useState<CategoryKey | undefined>(existing?.category);
  const [scores, setScores] = useState<Scores>(existing?.scores ?? emptyScores);
  const [notes, setNotes] = useState(existing?.notes ?? "");
  // Until the person answers "buy again?" themselves, the answer follows the score.
  const [chosen, setChosen] = useState<Verdict | null>(existing ? existing.verdict : null);
  const [nameMissing, setNameMissing] = useState(false);

  const overall = overallScore(scores);
  const verdict = chosen ?? suggestVerdict(overall);

  const onSave = () => {
    const clean = name.trim();
    if (!clean) {
      setNameMissing(true);
      return;
    }
    const pod = {
      id: existing?.id ?? newPodId(),
      name: clean,
      category,
      scores,
      notes: notes.trim(),
      verdict,
      createdAt: existing?.createdAt ?? Date.now(),
    };
    savePod(pod);
    success();
    // A pod with a drink is placed among the pods of that drink.
    const ranked = rankInCategory(currentPods(), category ?? "all");
    const place = ranked.findIndex((p) => p.id === pod.id) + 1;
    const among = category ? `${ranked.length} ${categoryLabel(category)} ${ranked.length === 1 ? "pod" : "pods"}` : `${ranked.length}`;
    toast.show({ message: overall === null ? `${clean} saved` : `${clean} ranks ${place} of ${among}` });
    router.back();
  };

  const onDelete = () => {
    if (!existing) return;
    const before = currentPods();
    deletePod(existing.id);
    toast.show({ message: `${existing.name} deleted`, action: { label: "Undo", onPress: () => restorePods(before) } });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ title: existing ? "Edit pod" : "New pod" }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 }}
      >
        <View style={readable}>
          <Input
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (t.trim()) setNameMissing(false);
            }}
            placeholder="Pod name"
            accessibilityLabel="Pod name"
            autoFocus={!existing}
            autoCapitalize="words"
            returnKeyType="done"
            className="text-[17px]"
          />
          {nameMissing ? <Text className="mt-stack text-[13px] text-destructive">Give the pod a name so you can find it later.</Text> : null}

          <Text className="mt-group text-[17px] font-semibold">Drink</Text>
          <View className="mt-item flex-row flex-wrap gap-2">
            {categories.map((d) => (
              <Chip
                key={d.key}
                label={d.label}
                selected={category === d.key}
                onPress={() => setCategory(category === d.key ? undefined : d.key)}
              />
            ))}
          </View>

          <View className="mt-group flex-row items-baseline">
            <Text style={{ fontSize: 56, lineHeight: 66, fontWeight: "800", letterSpacing: -2, color: c.primary, fontVariant: ["tabular-nums"] }}>
              {formatScore(overall)}
            </Text>
            <Text className="ml-inline text-[17px] font-semibold text-muted-foreground">/10</Text>
          </View>
          <Text className="text-[13px] text-muted-foreground">
            {overall === null ? "Score it below and the total works itself out" : "Average of what you scored"}
          </Text>

          <View className="mt-group gap-inset">
            {criteria.map((criterion) => (
              <View key={criterion.key}>
                <View className="flex-row items-baseline justify-between">
                  <Text className="flex-1 text-[17px] font-semibold">{criterion.label}</Text>
                  <Text className="text-[17px] font-semibold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {scores[criterion.key] === 0 ? "–" : scores[criterion.key]}
                  </Text>
                </View>
                <RatingInput
                  value={scores[criterion.key]}
                  onChange={(v) => setScores((s) => ({ ...s, [criterion.key]: v }))}
                  accessibilityLabel={criterion.label}
                  max={10}
                  glyph={ratingGlyphs.circle}
                  size={26}
                  gap={5}
                  describe={(v) => (v === 0 ? "Not scored" : `${v} out of 10`)}
                />
              </View>
            ))}
          </View>

          <Text className="mt-group text-[17px] font-semibold">Buy again?</Text>
          <View className="mt-item">
            <SegmentedControl options={verdictOptions} value={verdict} onChange={setChosen} />
          </View>

          <Text className="mt-group text-[17px] font-semibold">Notes</Text>
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="What it tasted like, how you made it"
            accessibilityLabel="Notes"
            multiline
            textAlignVertical="top"
            className="mt-item min-h-[96px] text-[17px]"
          />

          {existing ? (
            <Pressable
              accessibilityRole="button"
              onPress={onDelete}
              className="mt-pause min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
            >
              <Text className="text-[17px] text-destructive">Delete pod</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12 }} className="bg-background">
        <View style={readable}>
          <GlassButton label={existing ? "Save changes" : "Save pod"} prominent fullWidth onPress={onSave} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
