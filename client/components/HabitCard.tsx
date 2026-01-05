import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Habit } from "@/contexts/HabitContext";

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onDelete: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function HabitCard({ habit, onToggle, onDelete }: HabitCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(1);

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

  const handleCheckPressIn = () => {
    checkScale.value = withSpring(0.9, springConfig);
  };

  const handleCheckPressOut = () => {
    checkScale.value = withSpring(1, springConfig);
  };

  return (
    <AnimatedPressable
      onPress={onToggle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
        animatedStyle,
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: habit.completed }}
      accessibilityLabel={`${habit.name}, ${habit.completed ? "completed" : "not completed"}`}
    >
      <AnimatedPressable
        onPress={onToggle}
        onPressIn={handleCheckPressIn}
        onPressOut={handleCheckPressOut}
        style={[
          styles.checkbox,
          {
            backgroundColor: habit.completed ? theme.success : "transparent",
            borderColor: habit.completed ? theme.success : theme.border,
          },
          checkAnimatedStyle,
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        {habit.completed ? (
          <Feather name="check" size={16} color="#FFFFFF" />
        ) : null}
      </AnimatedPressable>

      <ThemedText
        style={[
          styles.habitName,
          habit.completed && {
            textDecorationLine: "line-through",
            color: theme.textSecondary,
          },
        ]}
      >
        {habit.name}
      </ThemedText>

      <Pressable
        onPress={onDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          { opacity: pressed ? 0.5 : 0.6 },
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityLabel={`Delete ${habit.name}`}
        accessibilityRole="button"
      >
        <Feather name="x" size={20} color={theme.textSecondary} />
      </Pressable>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    height: 64,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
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
  habitName: {
    flex: 1,
    fontSize: 17,
  },
  deleteButton: {
    padding: Spacing.xs,
  },
});
