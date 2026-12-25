import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fafafa",
    foreground: "#1b1512",
    card: "#ffffff",
    cardForeground: "#1b1512",
    primary: "#5b2a14",
    primaryForeground: "#ffffff",
    secondary: "#ececeb",
    secondaryForeground: "#1b1512",
    muted: "#ececeb",
    mutedForeground: "#625a55",
    destructive: "#c4161c",
    destructiveForeground: "#ffffff",
    border: "#e4e2e1",
    input: "#ececeb",
    // The top pod's band: espresso with crema figures. Not in global.css, so read it from useThemeColors().
    hero: "#3a1c0e",
    heroForeground: "#fbf3ea",
    heroMuted: "#d9c2ae",
    heroAccent: "#edb86e",
  },
  dark: {
    background: "#120d0a",
    foreground: "#f6efe9",
    card: "#1f1712",
    cardForeground: "#f6efe9",
    primary: "#e2a55a",
    primaryForeground: "#1a0f08",
    secondary: "#2b211b",
    secondaryForeground: "#f6efe9",
    muted: "#2b211b",
    mutedForeground: "#a89c93",
    destructive: "#ff5a4f",
    destructiveForeground: "#1a0f08",
    border: "#33281f",
    input: "#2b211b",
    hero: "#2c180d",
    heroForeground: "#fbf3ea",
    heroMuted: "#d9c2ae",
    heroAccent: "#edb86e",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
