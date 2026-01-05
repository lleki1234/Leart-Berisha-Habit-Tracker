import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { Habit, CATEGORY_COLORS, CATEGORY_ICONS, useHabits } from "@/contexts/HabitContext";

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onPress: () => void;
  onDelete: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function HabitCard({ habit, onToggle, onPress, onDelete }: HabitCardProps) {
  const { theme } = useTheme();
  const { isCompletedToday } = useHabits();
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(1);

  const completed = isCompletedToday(habit);
  const categoryColor = CATEGORY_COLORS[habit.category];
  const categoryIcon = CATEGORY_ICONS[habit.category];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handleCheckPress = () => {
    checkScale.value = withSequence(
      withSpring(0.8, springConfig),
      withSpring(1.1, springConfig),
      withSpring(1, springConfig)
    );
    onToggle();
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderLeftColor: categoryColor,
        },
        Shadows.small,
        animatedStyle,
      ]}
    >
      <Pressable
        onPress={handleCheckPress}
        style={[
          styles.checkbox,
          {
            backgroundColor: completed ? theme.success : "transparent",
            borderColor: completed ? theme.success : theme.border,
          },
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
      >
        {completed ? (
          <Feather name="check" size={14} color="#FFFFFF" />
        ) : null}
      </Pressable>

      <Pressable
        onPress={onPress}
        style={styles.contentPressable}
        accessibilityRole="button"
        accessibilityLabel={`View ${habit.name} details`}
      >
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <ThemedText
              style={[
                styles.habitName,
                completed && {
                  textDecorationLine: "line-through",
                  color: theme.textSecondary,
                },
              ]}
              numberOfLines={1}
            >
              {habit.name}
            </ThemedText>
          </View>
          <View style={styles.metaRow}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor + "20" }]}>
              <Feather name={categoryIcon as any} size={10} color={categoryColor} />
              <ThemedText style={[styles.categoryText, { color: categoryColor }]}>
                {habit.category.charAt(0).toUpperCase() + habit.category.slice(1)}
              </ThemedText>
            </View>
            {habit.currentStreak > 0 ? (
              <View style={styles.streakBadge}>
                <Feather name="zap" size={10} color={theme.warning} />
                <ThemedText style={[styles.streakText, { color: theme.warning }]}>
                  {habit.currentStreak} day{habit.currentStreak !== 1 ? "s" : ""}
                </ThemedText>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={onDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          { opacity: pressed ? 0.5 : 0.4 },
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityLabel={`Delete ${habit.name}`}
        accessibilityRole="button"
      >
        <Feather name="trash-2" size={18} color={theme.textSecondary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 76,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  contentPressable: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  habitName: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "500",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  streakText: {
    fontSize: 11,
    fontWeight: "600",
  },
  deleteButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
});
