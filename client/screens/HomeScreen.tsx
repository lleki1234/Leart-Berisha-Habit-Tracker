import React, { useState } from "react";
import { View, FlatList, StyleSheet, ActivityIndicator, Pressable, SectionList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { HabitCard } from "@/components/HabitCard";
import { StatsCard } from "@/components/StatsCard";
import { WeeklyChart } from "@/components/WeeklyChart";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { useHabits, Habit } from "@/contexts/HabitContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { habits, toggleHabit, deleteHabit, stats, isLoading, isCompletedToday } = useHabits();
  const [showCompleted, setShowCompleted] = useState(true);

  const handleAddHabit = () => {
    navigation.navigate("AddHabit");
  };

  const handleHabitPress = (habit: Habit) => {
    navigation.navigate("HabitDetail", { habitId: habit.id });
  };

  const completedHabits = habits.filter((h) => isCompletedToday(h));
  const pendingHabits = habits.filter((h) => !isCompletedToday(h));

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.statsGrid}>
        <StatsCard
          title="Completed Today"
          value={`${stats.completedToday}/${stats.totalHabits}`}
          subtitle={`${stats.completionRate}% done`}
          icon="check-circle"
          iconColor={theme.success}
          iconBgColor={theme.successLight}
        />
        <View style={{ width: Spacing.md }} />
        <StatsCard
          title="Longest Streak"
          value={stats.longestStreak}
          subtitle="days"
          icon="award"
          iconColor={theme.warning}
          iconBgColor={theme.warningLight}
        />
      </View>

      <WeeklyChart data={stats.weeklyProgress} />

      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>
          Today's Habits
        </ThemedText>
        {habits.length > 0 ? (
          <ThemedText style={[styles.habitCount, { color: theme.textSecondary }]}>
            {stats.completedToday} of {stats.totalHabits} completed
          </ThemedText>
        ) : null}
      </View>
    </View>
  );

  const renderHabit = ({ item }: { item: Habit }) => (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      layout={Layout.springify()}
    >
      <HabitCard
        habit={item}
        onToggle={() => toggleHabit(item.id)}
        onPress={() => handleHabitPress(item)}
        onDelete={() => deleteHabit(item.id)}
      />
    </Animated.View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.primaryLight }]}>
        <Feather name="target" size={48} color={theme.primary} />
      </View>
      <ThemedText style={styles.emptyTitle}>
        Start Your Journey
      </ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Add your first habit and begin building{"\n"}better routines today
      </ThemedText>
      <Pressable
        onPress={handleAddHabit}
        style={({ pressed }) => [
          styles.emptyButton,
          { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Feather name="plus" size={20} color="#FFFFFF" />
        <ThemedText style={styles.emptyButtonText}>Add Habit</ThemedText>
      </Pressable>
    </View>
  );

  const renderCompletedSection = () => {
    if (completedHabits.length === 0) return null;

    return (
      <View style={styles.completedSection}>
        <Pressable
          onPress={() => setShowCompleted(!showCompleted)}
          style={styles.completedHeader}
        >
          <ThemedText style={[styles.completedTitle, { color: theme.textSecondary }]}>
            Completed ({completedHabits.length})
          </ThemedText>
          <Feather
            name={showCompleted ? "chevron-up" : "chevron-down"}
            size={20}
            color={theme.textSecondary}
          />
        </Pressable>
        {showCompleted ? (
          <Animated.View entering={FadeIn.duration(200)}>
            {completedHabits.map((habit) => (
              <Animated.View
                key={habit.id}
                entering={FadeIn.duration(300)}
                layout={Layout.springify()}
              >
                <HabitCard
                  habit={habit}
                  onToggle={() => toggleHabit(habit.id)}
                  onPress={() => handleHabitPress(habit)}
                  onDelete={() => deleteHabit(habit.id)}
                />
              </Animated.View>
            ))}
          </Animated.View>
        ) : null}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View
        style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={pendingHabits}
        keyExtractor={(item) => item.id}
        renderItem={renderHabit}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={habits.length === 0 ? renderEmpty : null}
        ListFooterComponent={renderCompletedSection}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl + 80,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      />
      {habits.length > 0 ? (
        <FloatingActionButton
          onPress={handleAddHabit}
          style={{ bottom: insets.bottom + Spacing.xl }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  habitCount: {
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["4xl"],
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  completedSection: {
    marginTop: Spacing.lg,
  },
  completedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  completedTitle: {
    fontSize: 15,
    fontWeight: "500",
  },
});
