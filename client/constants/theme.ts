import { Platform } from "react-native";

const primaryLight = "#4A90E2";
const primaryDark = "#5FA3EF";

export const Colors = {
  light: {
    text: "#2C3E50",
    textSecondary: "#95A5A6",
    textMuted: "#BDC3C7",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: primaryLight,
    link: "#007AFF",
    backgroundRoot: "#F5F7FA",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#E8ECF0",
    backgroundTertiary: "#D0D8E0",
    backgroundGlass: "rgba(255, 255, 255, 0.85)",
    primary: primaryLight,
    primaryLight: "#E3F2FD",
    success: "#4CAF50",
    successLight: "#E8F5E9",
    warning: "#FF9800",
    warningLight: "#FFF3E0",
    error: "#F44336",
    errorLight: "#FFEBEE",
    border: "#E1E8ED",
    divider: "#ECEFF1",
    shadow: "#000000",
    cardGradientStart: "rgba(255, 255, 255, 0.95)",
    cardGradientEnd: "rgba(245, 247, 250, 0.9)",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#8E8E93",
    textMuted: "#636366",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: primaryDark,
    link: "#0A84FF",
    backgroundRoot: "#0D0D0D",
    backgroundDefault: "#1C1C1E",
    backgroundSecondary: "#2C2C2E",
    backgroundTertiary: "#3A3A3C",
    backgroundGlass: "rgba(28, 28, 30, 0.85)",
    primary: primaryDark,
    primaryLight: "#1A3A5C",
    success: "#34C759",
    successLight: "#1A3A2C",
    warning: "#FF9F0A",
    warningLight: "#3A2A1A",
    error: "#FF453A",
    errorLight: "#3A1A1A",
    border: "#38383A",
    divider: "#2C2C2E",
    shadow: "#000000",
    cardGradientStart: "rgba(44, 44, 46, 0.95)",
    cardGradientEnd: "rgba(28, 28, 30, 0.9)",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 56,
  inputHeight: 52,
  buttonHeight: 52,
  cardPadding: 20,
};

export const BorderRadius = {
  xs: 6,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 34,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 22,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 17,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 15,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 13,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 17,
    fontWeight: "500" as const,
  },
  button: {
    fontSize: 17,
    fontWeight: "600" as const,
  },
  stat: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
};

export const Shadows = {
  small: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
