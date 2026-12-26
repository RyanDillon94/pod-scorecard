import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  className?: string;
};

/** A pill that is either picked or not: a filter, or one choice from a short set. */
export function Chip({ label, selected, onPress, className }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-full px-4 active:opacity-70",
        selected ? "bg-primary" : "bg-secondary",
        className,
      )}
    >
      <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}
