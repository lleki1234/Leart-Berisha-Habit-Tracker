import React from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { HabitLocation } from "@/contexts/HabitContext";

interface MapPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (location: HabitLocation) => void;
  initialLocation?: HabitLocation;
}

export function MapPicker({ visible, onClose }: MapPickerProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  if (!visible) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          style={[styles.closeButton, { backgroundColor: theme.backgroundSecondary }]}
          onPress={onClose}
        >
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="map" size={48} color={theme.textMuted} />
        </View>
        <ThemedText style={[styles.title, { color: theme.text }]}>
          Map Picker
        </ThemedText>
        <ThemedText style={[styles.message, { color: theme.textMuted }]}>
          {Platform.OS === "web"
            ? "Map selection is not available on web. Please use the 'Current Location' button to detect your location automatically."
            : "Interactive maps require a development build. Use the 'Current Location' button on the previous screen to detect your location automatically using GPS."}
        </ThemedText>
        <Pressable
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={onClose}
        >
          <ThemedText style={styles.buttonText}>Go Back</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: Spacing.md,
    zIndex: 10,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  button: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
