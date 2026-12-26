import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { exportBackup, mergeBackup, parseBackup } from "@/lib/backup";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { currentPods, restorePods, usePods } from "@/lib/pod-store";
import { shareBackup } from "@/lib/share-backup";

export default function BackupScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const mine = usePods().filter((p) => !p.example).length;
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const onSave = async () => {
    try {
      if (await shareBackup(exportBackup(currentPods()))) success();
    } catch {
      toast.show({ message: "Couldn't save the backup. Try again." });
    }
  };

  const onRestore = () => {
    const backup = parseBackup(pasted);
    if (!backup) {
      setProblem("That doesn't look like a Pod Notes backup. Paste the whole backup, from the first { to the last }.");
      return;
    }
    if (backup.length === 0) {
      setProblem("That backup has no pods in it.");
      return;
    }
    const before = currentPods();
    restorePods(mergeBackup(before, backup));
    success();
    setPasted("");
    setProblem(null);
    toast.show({
      message: `${backup.length} ${backup.length === 1 ? "pod" : "pods"} restored`,
      action: { label: "Undo", onPress: () => restorePods(before) },
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 32 }}
      >
        <View style={readable}>
          <Text className="text-[22px] font-bold">Save a backup</Text>
          <Text className="mt-stack text-[15px] text-muted-foreground">
            {mine === 0
              ? "Score a pod of your own first, then you can back it up."
              : `Keep a copy of your ${mine} ${mine === 1 ? "pod" : "pods"} somewhere safe, like your files or an email to yourself.`}
          </Text>
          <Button onPress={onSave} disabled={mine === 0} className={mine === 0 ? "mt-item opacity-40" : "mt-item"}>
            Save a backup
          </Button>

          <Text className="mt-pause text-[22px] font-bold">Restore</Text>
          <Text className="mt-stack text-[15px] text-muted-foreground">
            Open your backup, copy all of it and paste it here. Pods already on this phone are kept.
          </Text>
          <Input
            value={pasted}
            onChangeText={(t) => {
              setPasted(t);
              setProblem(null);
            }}
            placeholder="Paste your backup"
            accessibilityLabel="Backup to restore"
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
            className="mt-item max-h-[160px] min-h-[96px] text-[15px]"
          />
          {problem ? <Text className="mt-stack text-[13px] text-destructive">{problem}</Text> : null}
          <Button
            variant="tinted"
            onPress={onRestore}
            disabled={!pasted.trim()}
            className={pasted.trim() ? "mt-item" : "mt-item opacity-40"}
          >
            Restore pods
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
