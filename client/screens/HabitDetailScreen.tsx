import React, { useState, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import {
  useHabits,
  HabitCategory,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  CATEGORY_LABELS,
} from "@/contexts/HabitContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "HabitDetail">;
type RouteProps = RouteProp<RootStackParamList, "HabitDetail">;

const CATEGORIES: HabitCategory[] = [
  "health",
  "productivity",
  "mindfulness",
  "fitness",
  "learning",
  "social",
  "other",
];

export default function HabitDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { theme } = useTheme();
  const { getHabitById, updateHabit, deleteHabit, isCompletedToday } = useHabits();

  const habit = getHabitById(route.params.habitId);

  const [name, setName] = useState(habit?.name || "");
  const [category, setCategory] = useState<HabitCategory>(habit?.category || "other");
  const [notes, setNotes] = useState(habit?.notes || "");
  const [hasChanges, setHasChanges] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "Habit Details",
      headerLeft: () => (
        <HeaderButton onPress={handleClose}>
          <ThemedText style={{ color: theme.textSecondary }}>Cancel</ThemedText>
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton onPress={handleSave} disabled={!hasChanges || !name.trim()}>
          <ThemedText
            style={{
              color: hasChanges && name.trim() ? theme.primary : theme.textMuted,
              fontWeight: "600",
            }}
          >
            Save
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, theme, hasChanges, name]);

  if (!habit) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Habit not found</ThemedText>
      </View>
    );
  }

  const handleClose = () => {
    navigation.goBack();
  };

  const handleSave = () => {
    if (name.trim()) {
      updateHabit(habit.id, { name: name.trim(), category, notes });
      navigation.goBack();
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Habit",
      `Are you sure you want to delete "${habit.name}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteHabit(habit.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleChange = () => {
    setHasChanges(true);
  };

  const completedDays = habit.completionHistory.filter((r) => r.completed).length;
  const createdDate = new Date(habit.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: theme.successLight }]}>
              <Feather name="check-circle" size={20} color={theme.success} />
            </View>
            <ThemedText style={styles.statValue}>{completedDays}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Days Done
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: theme.warningLight }]}>
              <Feather name="zap" size={20} color={theme.warning} />
            </View>
            <ThemedText style={styles.statValue}>{habit.currentStreak}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Current Streak
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: theme.primaryLight }]}>
              <Feather name="award" size={20} color={theme.primary} />
            </View>
            <ThemedText style={styles.statValue}>{habit.bestStreak}</ThemedText>
            <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
              Best Streak
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <ThemedText style={styles.label}>Name</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            },
          ]}
          value={name}
          onChangeText={(text) => {
            setName(text);
            handleChange();
          }}
          placeholder="Habit name"
          placeholderTextColor={theme.textMuted}
        />

        <ThemedText style={[styles.label, { marginTop: Spacing.lg }]}>Category</ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = category === cat;
            const color = CATEGORY_COLORS[cat];
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  setCategory(cat);
                  handleChange();
                }}
                style={({ pressed }) => [
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? color : theme.backgroundSecondary,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather
                  name={CATEGORY_ICONS[cat] as any}
                  size={14}
                  color={isSelected ? "#FFFFFF" : color}
                />
                <ThemedText
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? "#FFFFFF" : theme.text },
                  ]}
                >
                  {CATEGORY_LABELS[cat]}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        <ThemedText style={[styles.label, { marginTop: Spacing.lg }]}>Notes</ThemedText>
        <TextInput
          style={[
            styles.notesInput,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            },
          ]}
          value={notes}
          onChangeText={(text) => {
            setNotes(text);
            handleChange();
          }}
          placeholder="Add notes..."
          placeholderTextColor={theme.textMuted}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <View style={styles.infoRow}>
          <Feather name="calendar" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            Created on {createdDate}
          </ThemedText>
        </View>
      </View>

      <Pressable
        onPress={handleDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          {
            backgroundColor: theme.errorLight,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Feather name="trash-2" size={18} color={theme.error} />
        <ThemedText style={[styles.deleteText, { color: theme.error }]}>
          Delete Habit
        </ThemedText>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
  },
  categoryScroll: {
    marginHorizontal: -Spacing.lg,
  },
  categoryContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    flexDirection: "row",
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  notesInput: {
    height: 80,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: 14,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
