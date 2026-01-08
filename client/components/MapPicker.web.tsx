import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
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
    <View style={[styles.webFallback, { backgroundColor: theme.backgroundRoot, paddingTop: insets.top }]}>
      <View style={[styles.webContent, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="map-pin" size={48} color={theme.textMuted} />
        <ThemedText style={[styles.webTitle, { color: theme.text }]}>
          Map Not Available
        </ThemedText>
        <ThemedText style={[styles.webMessage, { color: theme.textSecondary }]}>
          Please use Expo Go on your mobile device to pick locations from the map.
        </ThemedText>
        <Pressable
          style={[styles.webButton, { backgroundColor: theme.primary }]}
          onPress={onClose}
        >
          <ThemedText style={styles.webButtonText}>Close</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  webContent: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    maxWidth: 320,
  },
  webTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  webMessage: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  webButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  webButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
