import React, { useState, useLayoutEffect } from "react";
import { View, StyleSheet, TextInput, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useHabits } from "@/contexts/HabitContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "AddHabit">;

const SUGGESTED_HABITS = ["Exercise", "Meditate", "Read", "Drink Water"];

export default function AddHabitScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { addHabit } = useHabits();
  const [habitName, setHabitName] = useState("");

  const canAdd = habitName.trim().length > 0;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <ThemedText style={{ color: theme.primary }}>Cancel</ThemedText>
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton
          onPress={handleAdd}
          disabled={!canAdd}
        >
          <ThemedText
            style={{
              color: canAdd ? theme.primary : theme.textSecondary,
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
      addHabit(habitName);
      navigation.goBack();
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setHabitName(suggestion);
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
      <ThemedText style={styles.label}>Habit Name</ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.backgroundDefault,
            color: theme.text,
            borderColor: theme.border,
          },
        ]}
        placeholder="e.g., Drink 8 glasses of water"
        placeholderTextColor={theme.textSecondary}
        value={habitName}
        onChangeText={setHabitName}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={handleAdd}
      />

      <ThemedText style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>
        Suggestions
      </ThemedText>
      <View style={styles.suggestionsContainer}>
        {SUGGESTED_HABITS.map((suggestion) => (
          <Pressable
            key={suggestion}
            onPress={() => handleSuggestionPress(suggestion)}
            style={({ pressed }) => [
              styles.suggestionChip,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <ThemedText style={styles.suggestionText}>{suggestion}</ThemedText>
          </Pressable>
        ))}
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
  label: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: Spacing.sm,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 17,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: Spacing.md,
  },
  suggestionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  suggestionChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 15,
  },
});
