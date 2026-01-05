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
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Profile">;

const PROFILE_KEY = "@user_profile";

type AvatarType = "mountain" | "plant" | "sun";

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

const avatarIcons: Record<AvatarType, { name: string; label: string }> = {
  mountain: { name: "triangle", label: "Mountain" },
  plant: { name: "feather", label: "Growth" },
  sun: { name: "sun", label: "Sunrise" },
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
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

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <ThemedText style={styles.sectionTitle}>Avatar</ThemedText>
      <View style={styles.avatarContainer}>
        {(Object.keys(avatarIcons) as AvatarType[]).map((avatarKey) => {
          const isSelected = profile.avatar === avatarKey;
          const iconInfo = avatarIcons[avatarKey];
          return (
            <Pressable
              key={avatarKey}
              onPress={() => handleAvatarSelect(avatarKey)}
              style={({ pressed }) => [
                styles.avatarOption,
                {
                  backgroundColor: isSelected
                    ? theme.primary
                    : theme.backgroundDefault,
                  borderColor: isSelected ? theme.primary : theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              accessibilityLabel={iconInfo.label}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <Feather
                name={iconInfo.name as any}
                size={32}
                color={isSelected ? "#FFFFFF" : theme.text}
              />
            </Pressable>
          );
        })}
      </View>

      <ThemedText style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>
        Display Name
      </ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.backgroundDefault,
            color: theme.text,
            borderColor: theme.border,
          },
        ]}
        placeholder="Your name"
        placeholderTextColor={theme.textSecondary}
        value={profile.displayName}
        onChangeText={(text) =>
          setProfile((prev) => ({ ...prev, displayName: text }))
        }
      />

      <ThemedText style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>
        Preferences
      </ThemedText>
      <View
        style={[
          styles.settingRow,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={styles.settingInfo}>
          <Feather name="bell" size={20} color={theme.text} />
          <ThemedText style={styles.settingText}>Daily Reminders</ThemedText>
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: Spacing.md,
  },
  avatarContainer: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  avatarOption: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 17,
    borderWidth: 1,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  settingText: {
    fontSize: 17,
  },
});
