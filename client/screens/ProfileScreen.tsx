import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useHabits } from "@/contexts/HabitContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Profile">;

const PROFILE_KEY = "@user_profile";

type AvatarType = "mountain" | "plant" | "sun" | "star" | "heart";

interface Profile {
  displayName: string;
  avatar: AvatarType;
  notificationsEnabled: boolean;
}

const defaultProfile: Profile = {
  displayName: "",
  avatar: "plant",
  notificationsEnabled: false,
};

const avatarOptions: { key: AvatarType; icon: string; color: string }[] = [
  { key: "mountain", icon: "triangle", color: "#4A90E2" },
  { key: "plant", icon: "feather", color: "#4CAF50" },
  { key: "sun", icon: "sun", color: "#FF9800" },
  { key: "star", icon: "star", color: "#9C27B0" },
  { key: "heart", icon: "heart", color: "#E91E63" },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { stats, habits } = useHabits();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isHydrated, setIsHydrated] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <ThemedText style={{ color: theme.primary, fontWeight: "600" }}>
            Done
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, theme]);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (isHydrated) {
      saveProfile();
    }
  }, [profile, isHydrated]);

  const loadProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem(PROFILE_KEY);
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      setIsHydrated(true);
    }
  };

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error("Failed to save profile:", error);
    }
  };

  const handleAvatarSelect = (avatar: AvatarType) => {
    setProfile((prev) => ({ ...prev, avatar }));
  };

  const selectedAvatar = avatarOptions.find((a) => a.key === profile.avatar) || avatarOptions[1];

  const totalCompletions = habits.reduce(
    (sum, h) => sum + h.completionHistory.filter((r) => r.completed).length,
    0
  );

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
      <View style={[styles.profileHeader, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <View style={[styles.avatarLarge, { backgroundColor: selectedAvatar.color + "20" }]}>
          <Feather name={selectedAvatar.icon as any} size={48} color={selectedAvatar.color} />
        </View>
        <TextInput
          style={[styles.nameInput, { color: theme.text }]}
          placeholder="Your Name"
          placeholderTextColor={theme.textMuted}
          value={profile.displayName}
          onChangeText={(text) => setProfile((prev) => ({ ...prev, displayName: text }))}
          textAlign="center"
        />
        <ThemedText style={[styles.memberSince, { color: theme.textSecondary }]}>
          Tracking {stats.totalHabits} habit{stats.totalHabits !== 1 ? "s" : ""}
        </ThemedText>
      </View>

      <View style={[styles.statsCard, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <ThemedText style={styles.sectionTitle}>Your Achievements</ThemedText>
        <View style={styles.achievementsGrid}>
          <View style={styles.achievementItem}>
            <View style={[styles.achievementIcon, { backgroundColor: theme.successLight }]}>
              <Feather name="check-circle" size={24} color={theme.success} />
            </View>
            <ThemedText style={styles.achievementValue}>{totalCompletions}</ThemedText>
            <ThemedText style={[styles.achievementLabel, { color: theme.textSecondary }]}>
              Total Done
            </ThemedText>
          </View>
          <View style={styles.achievementItem}>
            <View style={[styles.achievementIcon, { backgroundColor: theme.warningLight }]}>
              <Feather name="zap" size={24} color={theme.warning} />
            </View>
            <ThemedText style={styles.achievementValue}>{stats.longestStreak}</ThemedText>
            <ThemedText style={[styles.achievementLabel, { color: theme.textSecondary }]}>
              Best Streak
            </ThemedText>
          </View>
          <View style={styles.achievementItem}>
            <View style={[styles.achievementIcon, { backgroundColor: theme.primaryLight }]}>
              <Feather name="target" size={24} color={theme.primary} />
            </View>
            <ThemedText style={styles.achievementValue}>{stats.completionRate}%</ThemedText>
            <ThemedText style={[styles.achievementLabel, { color: theme.textSecondary }]}>
              Today
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <ThemedText style={styles.sectionTitle}>Choose Your Avatar</ThemedText>
        <View style={styles.avatarGrid}>
          {avatarOptions.map((option) => {
            const isSelected = profile.avatar === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => handleAvatarSelect(option.key)}
                style={({ pressed }) => [
                  styles.avatarOption,
                  {
                    backgroundColor: isSelected ? option.color : theme.backgroundSecondary,
                    borderColor: isSelected ? option.color : "transparent",
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Feather
                  name={option.icon as any}
                  size={28}
                  color={isSelected ? "#FFFFFF" : option.color}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <ThemedText style={styles.sectionTitle}>Settings</ThemedText>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <View style={[styles.settingIcon, { backgroundColor: theme.primaryLight }]}>
              <Feather name="bell" size={18} color={theme.primary} />
            </View>
            <View>
              <ThemedText style={styles.settingLabel}>Daily Reminders</ThemedText>
              <ThemedText style={[styles.settingDescription, { color: theme.textSecondary }]}>
                Get notified to complete habits
              </ThemedText>
            </View>
          </View>
          <Switch
            value={profile.notificationsEnabled}
            onValueChange={(value) =>
              setProfile((prev) => ({ ...prev, notificationsEnabled: value }))
            }
            trackColor={{ false: theme.border, true: theme.success }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <View style={styles.infoRow}>
          <Feather name="info" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            Daily Habits v1.0
          </ThemedText>
        </View>
      </View>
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
  profileHeader: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    minWidth: 200,
  },
  memberSince: {
    fontSize: 14,
  },
  statsCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.lg,
  },
  achievementsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  achievementItem: {
    alignItems: "center",
  },
  achievementIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  achievementValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  achievementLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  avatarGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  avatarOption: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  settingDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: 14,
  },
});
