import React, { useState, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, ScrollView, Platform, ActivityIndicator, Alert, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { MapPicker } from "@/components/MapPicker";
import { useHabits, HabitCategory, HabitLocation, CATEGORY_COLORS, CATEGORY_ICONS, CATEGORY_LABELS } from "@/contexts/HabitContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "AddHabit">;

const SUGGESTED_HABITS: { name: string; category: HabitCategory }[] = [
  { name: "Drink 8 glasses of water", category: "health" },
  { name: "Exercise for 30 minutes", category: "fitness" },
  { name: "Meditate for 10 minutes", category: "mindfulness" },
  { name: "Read for 20 minutes", category: "learning" },
  { name: "Practice gratitude", category: "mindfulness" },
  { name: "Take vitamins", category: "health" },
];

const CATEGORIES: HabitCategory[] = [
  "health",
  "productivity",
  "mindfulness",
  "fitness",
  "learning",
  "social",
  "other",
];

export default function AddHabitScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { addHabit } = useHabits();
  const [habitName, setHabitName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<HabitCategory>("other");
  const [notes, setNotes] = useState("");
  const [location, setLocation] = useState("");
  const [locationData, setLocationData] = useState<HabitLocation | undefined>();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const canAdd = habitName.trim().length > 0;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <ThemedText style={{ color: theme.textSecondary }}>Cancel</ThemedText>
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton onPress={handleAdd} disabled={!canAdd}>
          <ThemedText
            style={{
              color: canAdd ? theme.primary : theme.textMuted,
              fontWeight: "600",
            }}
          >
            Add
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, theme, habitName, canAdd]);

  const handleAdd = () => {
    if (canAdd) {
      addHabit(habitName, selectedCategory, notes, location, locationData);
      navigation.goBack();
    }
  };

  const handleGetCurrentLocation = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Not Available", "Location features require Expo Go on a mobile device.");
      return;
    }

    setIsGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is needed to use this feature.");
        setIsGettingLocation(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const results = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      let address = `${currentLocation.coords.latitude.toFixed(4)}, ${currentLocation.coords.longitude.toFixed(4)}`;
      if (results.length > 0) {
        const place = results[0];
        const parts = [place.name, place.street, place.city, place.region].filter(Boolean);
        if (parts.length > 0) {
          address = parts.join(", ");
        }
      }

      setLocation(address);
      setLocationData({
        address,
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.error("Error getting location:", error);
      Alert.alert("Error", "Could not get your current location.");
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleOpenMapPicker = () => {
    if (Platform.OS === "web") {
      Alert.alert("Not Available", "Map picker requires Expo Go on a mobile device.");
      return;
    }
    setShowMapPicker(true);
  };

  const handleSelectLocation = (selected: HabitLocation) => {
    setLocation(selected.address);
    setLocationData(selected);
    setShowMapPicker(false);
  };

  const handleClearLocation = () => {
    setLocation("");
    setLocationData(undefined);
  };

  const handleSuggestionPress = (suggestion: { name: string; category: HabitCategory }) => {
    setHabitName(suggestion.name);
    setSelectedCategory(suggestion.category);
  };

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
      <View style={[styles.inputCard, { backgroundColor: theme.backgroundDefault }, Shadows.small]}>
        <ThemedText style={styles.label}>Habit Name</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            },
          ]}
          placeholder="What do you want to build?"
          placeholderTextColor={theme.textMuted}
          value={habitName}
          onChangeText={setHabitName}
          autoFocus
          returnKeyType="next"
        />

        <ThemedText style={[styles.label, { marginTop: Spacing.lg }]}>Category</ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const color = CATEGORY_COLORS[category];
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  {
                    backgroundColor: isSelected ? color : theme.backgroundSecondary,
                    borderColor: isSelected ? color : "transparent",
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather
                  name={CATEGORY_ICONS[category] as any}
                  size={14}
                  color={isSelected ? "#FFFFFF" : color}
                />
                <ThemedText
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? "#FFFFFF" : theme.text },
                  ]}
                >
                  {CATEGORY_LABELS[category]}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        <ThemedText style={[styles.label, { marginTop: Spacing.lg }]}>
          Location (optional)
        </ThemedText>
        
        {location ? (
          <View style={[styles.selectedLocation, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={styles.selectedLocationContent}>
              <Feather name="map-pin" size={18} color={theme.primary} />
              <ThemedText style={[styles.selectedLocationText, { color: theme.text }]} numberOfLines={2}>
                {location}
              </ThemedText>
            </View>
            <Pressable onPress={handleClearLocation} hitSlop={8}>
              <Feather name="x" size={20} color={theme.textMuted} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.locationButtons}>
            <Pressable
              style={[styles.locationButton, { backgroundColor: theme.backgroundSecondary }]}
              onPress={handleGetCurrentLocation}
              disabled={isGettingLocation}
            >
              {isGettingLocation ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                <Feather name="navigation" size={18} color={theme.primary} />
              )}
              <ThemedText style={[styles.locationButtonText, { color: theme.text }]}>
                {isGettingLocation ? "Getting location..." : "Current Location"}
              </ThemedText>
            </Pressable>
            
            <Pressable
              style={[styles.locationButton, { backgroundColor: theme.backgroundSecondary }]}
              onPress={handleOpenMapPicker}
            >
              <Feather name="map" size={18} color={theme.primary} />
              <ThemedText style={[styles.locationButtonText, { color: theme.text }]}>
                Pick from Map
              </ThemedText>
            </Pressable>
          </View>
        )}

        <ThemedText style={[styles.label, { marginTop: Spacing.lg }]}>
          Notes (optional)
        </ThemedText>
        <TextInput
          style={[
            styles.notesInput,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            },
          ]}
          placeholder="Add any notes or reminders..."
          placeholderTextColor={theme.textMuted}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.suggestionsSection}>
        <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          Quick Add Suggestions
        </ThemedText>
        <View style={styles.suggestionsGrid}>
          {SUGGESTED_HABITS.map((suggestion, index) => (
            <Pressable
              key={index}
              onPress={() => handleSuggestionPress(suggestion)}
              style={({ pressed }) => [
                styles.suggestionCard,
                {
                  backgroundColor: theme.backgroundDefault,
                  borderLeftColor: CATEGORY_COLORS[suggestion.category],
                  opacity: pressed ? 0.8 : 1,
                },
                Shadows.small,
              ]}
            >
              <Feather
                name={CATEGORY_ICONS[suggestion.category] as any}
                size={16}
                color={CATEGORY_COLORS[suggestion.category]}
              />
              <ThemedText style={styles.suggestionText} numberOfLines={2}>
                {suggestion.name}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <Modal visible={showMapPicker} animationType="slide" presentationStyle="fullScreen">
        <MapPicker
          visible={showMapPicker}
          onClose={() => setShowMapPicker(false)}
          onSelectLocation={handleSelectLocation}
          initialLocation={locationData}
        />
      </Modal>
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
  inputCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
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
    borderWidth: 1,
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
  suggestionsSection: {
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.md,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  suggestionsGrid: {
    gap: Spacing.sm,
  },
  suggestionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    gap: Spacing.md,
  },
  suggestionText: {
    flex: 1,
    fontSize: 15,
  },
  locationButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  locationButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  locationButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectedLocation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  selectedLocationContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  selectedLocationText: {
    flex: 1,
    fontSize: 15,
  },
});
