import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator, NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import HomeScreen from "@/screens/HomeScreen";
import AddHabitScreen from "@/screens/AddHabitScreen";
import HabitDetailScreen from "@/screens/HabitDetailScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";

export type RootStackParamList = {
  Home: undefined;
  AddHabit: undefined;
  HabitDetail: { habitId: string };
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function ProfileButton({ navigation }: { navigation: NativeStackNavigationProp<RootStackParamList, "Home"> }) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={() => navigation.navigate("Profile")}
      accessibilityLabel="Settings"
      style={{ padding: 8 }}
    >
      <Feather name="settings" size={22} color={theme.text} />
    </Pressable>
  );
}

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }) => ({
          headerTitle: () => <HeaderTitle title="Daily Habits" />,
          headerRight: () => <ProfileButton navigation={navigation} />,
        })}
      />
      <Stack.Screen
        name="AddHabit"
        component={AddHabitScreen}
        options={{
          presentation: "modal",
          headerTitle: "New Habit",
        }}
      />
      <Stack.Screen
        name="HabitDetail"
        component={HabitDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Habit Details",
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          presentation: "modal",
          headerTitle: "Profile",
        }}
      />
    </Stack.Navigator>
  );
}
