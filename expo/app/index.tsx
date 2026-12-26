import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions, SegmentedControl } from "@/components/native";
import { Chip } from "@/components/ui/Chip";
import { GlassButton } from "@/components/ui/GlassButton";
import { Text } from "@/components/ui/Text";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { clearExamples, currentPods, restorePods, usePods } from "@/lib/pod-store";
import {
  categories,
  categoryLabel,
  formatScore,
  overallScore,
  rankInCategory,
  verdictLabels,
  type CategoryKey,
  type Pod,
  type Verdict,
} from "@/lib/pods";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Filter = "all" | Verdict;

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Buy again", value: "again" },
  { label: "Maybe", value: "maybe" },
  { label: "Skip", value: "no" },
];

const drinks: { label: string; value: CategoryKey | "all" }[] = [
  { label: "All drinks", value: "all" },
  ...categories.map((d) => ({ label: d.label, value: d.key })),
];

const ACTION_HEIGHT = 74;

export default function PodsScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const pods = usePods();
  const [filter, setFilter] = useState<Filter>("all");
  const [drink, setDrink] = useState<CategoryKey | "all">("all");
  useToastClearance(ACTION_HEIGHT);

  // Picking a drink ranks its pods against each other only.
  const ranked = useMemo(() => rankInCategory(pods, drink), [pods, drink]);
  const rankOf = useMemo(() => new Map(ranked.map((p, i) => [p.id, i + 1])), [ranked]);
  const shown = filter === "all" ? ranked : ranked.filter((p) => p.verdict === filter);
  const top = ranked[0];
  const hasExamples = pods.some((p) => p.example);

  const open = (pod: Pod) => router.push({ pathname: "/pod", params: { id: pod.id } });

  const onClearExamples = () => {
    const before = currentPods();
    clearExamples();
    toast.show({ message: "Examples cleared", action: { label: "Undo", onPress: () => restorePods(before) } });
  };

  const header = (
    <View>
      {top ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Top pod: ${top.name}, ${formatScore(overallScore(top.scores))} out of 10, ${verdictLabels[top.verdict]}`}
          onPress={() => open(top)}
          className="active:opacity-90"
          style={{ backgroundColor: c.hero }}
        >
          <View style={readable} className="px-margin pb-group pt-group">
            <View className="flex-row items-baseline">
              <Text style={{ color: c.heroAccent, fontSize: 88, lineHeight: 104, fontWeight: "800", letterSpacing: -3, fontVariant: ["tabular-nums"] }}>
                {formatScore(overallScore(top.scores))}
              </Text>
              <Text style={{ color: c.heroMuted, fontSize: 22, fontWeight: "600", marginLeft: 6 }}>/10</Text>
            </View>
            <Text style={{ color: c.heroForeground, fontSize: 28, lineHeight: 34, fontWeight: "700", letterSpacing: -0.4 }}>{top.name}</Text>
            <Text style={{ color: c.heroMuted, fontSize: 15, marginTop: 4 }}>
              {drink === "all" ? "Your top pod so far" : `Your top ${categoryLabel(drink)} pod so far`}
            </Text>
          </View>
        </Pressable>
      ) : null}
      {pods.length > 0 ? (
        <View style={readable} className="px-margin pt-group">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            className="mb-item"
          >
            {drinks.map((d) => (
              <Chip key={d.value} label={d.label} selected={drink === d.value} onPress={() => setDrink(d.value)} />
            ))}
          </ScrollView>
          <SegmentedControl options={filters} value={filter} onChange={setFilter} />
          {hasExamples ? (
            <View className="mt-item flex-row items-center justify-between">
              <Text className="flex-1 text-[13px] text-muted-foreground">These are example pods</Text>
              <Pressable
                accessibilityRole="button"
                onPress={onClearExamples}
                className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
              >
                <Text className="text-[15px] font-semibold text-primary">Clear examples</Text>
              </Pressable>
            </View>
          ) : (
            <View className="h-item" />
          )}
        </View>
      ) : null}
    </View>
  );

  const empty = (
    <View style={readable} className="items-center px-margin pt-hero">
      <Text className="text-center text-[22px] font-bold">
        {pods.length === 0
          ? "No pods scored yet"
          : filter === "all"
            ? `No ${categoryLabel(drink as CategoryKey)} pods yet`
            : drink === "all"
              ? `No pods marked ${verdictLabels[filter]}`
              : `No ${categoryLabel(drink)} pods marked ${verdictLabels[filter]}`}
      </Text>
      <Text className="mt-stack text-center text-[15px] text-muted-foreground">
        {pods.length === 0
          ? "Add the pod you just tried and see how it stacks up."
          : filter === "all"
            ? "Pods you tag with this drink will show here."
            : "Pods you give this answer will show here."}
      </Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <HeaderActions actions={[{ icon: "square.and.arrow.up", label: "Backup", onPress: () => router.push("/backup") }]} />
      <FlatList
        data={shown}
        keyExtractor={(p) => p.id}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={{ paddingBottom: ACTION_HEIGHT + insets.bottom + 32 }}
        renderItem={({ item, index }) => {
          const score = overallScore(item.scores);
          return (
            <Pressable accessibilityRole="button" onPress={() => open(item)} className="active:bg-secondary">
              <View style={readable} className="min-h-[68px] flex-row items-center px-margin">
                <Text className="w-[32px] text-[17px] font-semibold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {rankOf.get(item.id)}
                </Text>
                <View className="flex-1 py-item">
                  <Text className="text-[17px] font-semibold" numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text
                    className={item.verdict === "again" ? "text-[15px] font-medium text-primary" : "text-[15px] text-muted-foreground"}
                  >
                    {verdictLabels[item.verdict]}
                    {item.category ? <Text className="text-[15px] font-normal text-muted-foreground"> · {categoryLabel(item.category)}</Text> : null}
                  </Text>
                </View>
                <Text className="ml-item text-[22px] font-bold" style={{ fontVariant: ["tabular-nums"] }}>
                  {formatScore(score)}
                </Text>
                <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} style={{ width: 16, height: 16, marginLeft: 8 }} />
              </View>
              {index < shown.length - 1 ? (
                <View style={readable} className="px-margin">
                  <View className="ml-[32px] h-hairline bg-border" />
                </View>
              ) : null}
            </Pressable>
          );
        }}
      />
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
        <LinearGradient
          pointerEvents="none"
          colors={[`${c.background}00`, c.background, c.background]}
          locations={[0, 0.45, 1]}
          style={{ position: "absolute", left: 0, right: 0, top: -32, bottom: 0 }}
        />
        <View style={[readable, { paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12 }]}>
          <GlassButton label="Add a pod" systemImage="plus" prominent fullWidth onPress={() => router.push("/pod")} />
        </View>
      </View>
    </View>
  );
}
