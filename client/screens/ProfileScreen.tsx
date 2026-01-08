import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Switch, Platform, Alert, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { decode } from "base64-arraybuffer";
import * as Notifications from "expo-notifications";
import DateTimePicker from "@react-native-community/datetimepicker";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useHabits } from "@/contexts/HabitContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { supabase, saveUserProfile, getUserProfile, UserProfile as SupabaseUserProfile } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Profile">;

const PROFILE_KEY = "@user_profile";

type AvatarType = "mountain" | "plant" | "sun" | "star" | "heart" | "custom";

interface Profile {
  displayName: string;
  avatar: AvatarType;
  notificationsEnabled: boolean;
  profileImageUrl: string | null;
  reminderHour: number;
  reminderMinute: number;
}

const defaultProfile: Profile = {
  displayName: "",
  avatar: "plant",
  notificationsEnabled: false,
  profileImageUrl: null,
  reminderHour: 9,
  reminderMinute: 0,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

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
  const { user, signOut } = useAuth();
  const userId = user?.id || "default_user";
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [notificationId, setNotificationId] = useState<string | null>(null);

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
      const supabaseProfile = await getUserProfile(userId);
      
      if (supabaseProfile) {
        const storedLocal = await AsyncStorage.getItem(PROFILE_KEY);
        const localParsed = storedLocal ? JSON.parse(storedLocal) : {};
        const converted: Profile = {
          displayName: supabaseProfile.display_name || "",
          avatar: (supabaseProfile.avatar_type as AvatarType) || "plant",
          notificationsEnabled: supabaseProfile.notifications_enabled || false,
          profileImageUrl: supabaseProfile.profile_image_url,
          reminderHour: localParsed.reminderHour ?? 9,
          reminderMinute: localParsed.reminderMinute ?? 0,
        };
        setProfile(converted);
        await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(converted));
      } else {
        const stored = await AsyncStorage.getItem(PROFILE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setProfile({ ...defaultProfile, ...parsed });
        }
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
      const stored = await AsyncStorage.getItem(PROFILE_KEY);
      if (stored) {
        setProfile({ ...defaultProfile, ...JSON.parse(stored) });
      }
    } finally {
      setIsHydrated(true);
    }
  };

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      
      const supabaseProfile: SupabaseUserProfile = {
        user_id: userId,
        display_name: profile.displayName,
        avatar_type: profile.avatar,
        notifications_enabled: profile.notificationsEnabled,
        profile_image_url: profile.profileImageUrl,
      };
      await saveUserProfile(supabaseProfile);
    } catch (error) {
      console.error("Failed to save profile:", error);
    }
  };

  const requestNotificationPermission = async (): Promise<boolean> => {
    if (Platform.OS === "web") {
      return false;
    }
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === "granted";
  };

  const scheduleDailyReminder = async (hour: number, minute: number): Promise<boolean> => {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) {
      Alert.alert(
        "Permission Required",
        "Please enable notifications in your device settings to receive daily reminders."
      );
      return false;
    }

    try {
      if (notificationId) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Daily Habits Reminder",
          body: "Time to log your habits for today!",
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });

      setNotificationId(id);
      return true;
    } catch (error) {
      console.error("Failed to schedule notification:", error);
      return false;
    }
  };

  const cancelDailyReminder = async () => {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      setNotificationId(null);
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  const handleNotificationToggle = async (enabled: boolean) => {
    if (enabled) {
      if (Platform.OS === "web") {
        Alert.alert(
          "Not Available",
          "Push notifications only work on mobile devices. Please use Expo Go on your phone."
        );
        return;
      }
      
      const success = await scheduleDailyReminder(profile.reminderHour, profile.reminderMinute);
      if (success) {
        setProfile((prev) => ({ ...prev, notificationsEnabled: true }));
      }
    } else {
      await cancelDailyReminder();
      setProfile((prev) => ({ ...prev, notificationsEnabled: false }));
    }
  };

  const handleTimeChange = async (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === "ios");
    
    if (selectedTime) {
      const hour = selectedTime.getHours();
      const minute = selectedTime.getMinutes();
      setProfile((prev) => ({ ...prev, reminderHour: hour, reminderMinute: minute }));
      
      if (profile.notificationsEnabled) {
        await scheduleDailyReminder(hour, minute);
      }
    }
  };

  const formatTime = (hour: number, minute: number): string => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    const displayMinute = minute.toString().padStart(2, "0");
    return `${displayHour}:${displayMinute} ${period}`;
  };

  const pickImage = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Not Available", "Run in Expo Go to use this feature");
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permission Required", "Please allow access to your photos to set a profile picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      await uploadImage(result.assets[0].base64, result.assets[0].uri);
    }
  };

  const uploadImage = async (base64Data: string, localUri: string) => {
    setIsUploading(true);
    try {
      const fileName = `${userId}_${Date.now()}.jpg`;
      const filePath = `profile_images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(filePath, decode(base64Data), {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        Alert.alert("Upload Failed", "Could not upload image. Please check your Supabase storage bucket is set up.");
        return;
      }

      const { data: urlData } = supabase.storage
        .from("profile-images")
        .getPublicUrl(filePath);

      if (urlData?.publicUrl) {
        setProfile((prev) => ({
          ...prev,
          avatar: "custom",
          profileImageUrl: urlData.publicUrl,
        }));
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
      Alert.alert("Error", "Something went wrong while uploading your photo.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAvatarSelect = (avatar: AvatarType) => {
    if (avatar !== "custom") {
      setProfile((prev) => ({ ...prev, avatar, profileImageUrl: null }));
    }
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
        <Pressable onPress={pickImage} style={styles.avatarContainer}>
          {profile.avatar === "custom" && profile.profileImageUrl ? (
            <Image
              source={{ uri: profile.profileImageUrl }}
              style={styles.avatarImage}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.avatarLarge, { backgroundColor: selectedAvatar.color + "20" }]}>
              <Feather name={selectedAvatar.icon as any} size={48} color={selectedAvatar.color} />
            </View>
          )}
          {isUploading ? (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator color="#FFFFFF" />
            </View>
          ) : (
            <View style={[styles.cameraButton, { backgroundColor: theme.primary }]}>
              <Feather name="camera" size={14} color="#FFFFFF" />
            </View>
          )}
        </Pressable>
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
        <ThemedText style={styles.sectionTitle}>Daily Reminder</ThemedText>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <View style={[styles.settingIcon, { backgroundColor: theme.primaryLight }]}>
              <Feather name="bell" size={18} color={theme.primary} />
            </View>
            <View>
              <ThemedText style={styles.settingLabel}>Enable Reminders</ThemedText>
              <ThemedText style={[styles.settingDescription, { color: theme.textSecondary }]}>
                Get notified to log your habits
              </ThemedText>
            </View>
          </View>
          <Switch
            value={profile.notificationsEnabled}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: theme.border, true: theme.success }}
            thumbColor="#FFFFFF"
          />
        </View>

        {profile.notificationsEnabled ? (
          <View style={[styles.settingRow, { marginTop: Spacing.md }]}>
            <View style={styles.settingInfo}>
              <View style={[styles.settingIcon, { backgroundColor: theme.warningLight }]}>
                <Feather name="clock" size={18} color={theme.warning} />
              </View>
              <View>
                <ThemedText style={styles.settingLabel}>Reminder Time</ThemedText>
                <ThemedText style={[styles.settingDescription, { color: theme.textSecondary }]}>
                  When to remind you daily
                </ThemedText>
              </View>
            </View>
            <Pressable
              onPress={() => setShowTimePicker(true)}
              style={({ pressed }) => [
                styles.timeButton,
                { backgroundColor: theme.backgroundSecondary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <ThemedText style={styles.timeButtonText}>
                {formatTime(profile.reminderHour, profile.reminderMinute)}
              </ThemedText>
              <Feather name="chevron-right" size={16} color={theme.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {showTimePicker ? (
          <DateTimePicker
            value={(() => {
              const date = new Date();
              date.setHours(profile.reminderHour);
              date.setMinutes(profile.reminderMinute);
              return date;
            })()}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={handleTimeChange}
          />
        ) : null}

        {Platform.OS === "web" && profile.notificationsEnabled ? (
          <ThemedText style={[styles.webNotice, { color: theme.textMuted }]}>
            Notifications only work on mobile devices. Test with Expo Go on your phone.
          </ThemedText>
        ) : null}
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.logoutButton,
          { backgroundColor: theme.errorLight, opacity: pressed ? 0.8 : 1 },
        ]}
        onPress={() => {
          Alert.alert(
            "Sign Out",
            "Are you sure you want to sign out?",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Out", style: "destructive", onPress: signOut },
            ]
          );
        }}
      >
        <Feather name="log-out" size={18} color={theme.error} />
        <ThemedText style={[styles.logoutText, { color: theme.error }]}>
          Sign Out
        </ThemedText>
      </Pressable>

      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <View style={styles.infoRow}>
          <Feather name="info" size={16} color={theme.textSecondary} />
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            Daily Habits v1.0
          </ThemedText>
        </View>
        {user?.email && (
          <ThemedText style={[styles.emailText, { color: theme.textMuted }]}>
            Signed in as {user.email}
          </ThemedText>
        )}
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
  avatarContainer: {
    position: "relative",
    marginBottom: Spacing.md,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  uploadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 50,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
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
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  timeButtonText: {
    fontSize: 15,
    fontWeight: "500",
  },
  webNotice: {
    fontSize: 12,
    marginTop: Spacing.md,
    textAlign: "center",
    fontStyle: "italic",
  },
  emailText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});
