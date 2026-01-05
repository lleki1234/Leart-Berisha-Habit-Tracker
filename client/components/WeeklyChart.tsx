import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface WeeklyChartProps {
  data: number[];
}

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function Bar({ value, color, bgColor }: { value: number; color: string; bgColor: string }) {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: withTiming(`${Math.max(value, 5)}%`, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      }),
    };
  }, [value]);

  return (
    <View style={[styles.barContainer, { backgroundColor: bgColor }]}>
      <Animated.View
        style={[
          styles.bar,
          { backgroundColor: color },
          animatedStyle,
        ]}
      />
    </View>
  );
}

export function WeeklyChart({ data }: WeeklyChartProps) {
  const { theme } = useTheme();

  const getDayLabels = (): string[] => {
    const labels: string[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayOfWeek = date.getDay();
      const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      labels.push(DAYS[adjustedDay]);
    }
    return labels;
  };

  const dayLabels = getDayLabels();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.small,
      ]}
    >
      <View style={styles.header}>
        <ThemedText style={styles.title}>Weekly Progress</ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
          Last 7 days
        </ThemedText>
      </View>
      <View style={styles.chartContainer}>
        {data.map((value, index) => {
          const isToday = index === 6;
          return (
            <View key={index} style={styles.barWrapper}>
              <Bar
                value={value}
                color={isToday ? theme.primary : theme.success}
                bgColor={theme.backgroundSecondary}
              />
              <ThemedText
                style={[
                  styles.dayLabel,
                  {
                    color: isToday ? theme.primary : theme.textSecondary,
                    fontWeight: isToday ? "600" : "400",
                  },
                ]}
              >
                {dayLabels[index]}
              </ThemedText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 13,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 100,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  barContainer: {
    width: "100%",
    height: 80,
    borderRadius: BorderRadius.xs,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: BorderRadius.xs,
  },
  dayLabel: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
});
