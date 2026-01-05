import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Habit {
  id: string;
  name: string;
  completed: boolean;
}

interface HabitContextType {
  habits: Habit[];
  addHabit: (name: string) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  isLoading: boolean;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

const STORAGE_KEY = "@daily_habits";

const defaultHabits: Habit[] = [
  { id: "1", name: "Drink Water", completed: false },
  { id: "2", name: "Study", completed: false },
  { id: "3", name: "Exercise", completed: false },
];

export function HabitProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveHabits();
    }
  }, [habits, isLoading]);

  const loadHabits = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHabits(JSON.parse(stored));
      } else {
        setHabits(defaultHabits);
      }
    } catch (error) {
      console.error("Failed to load habits:", error);
      setHabits(defaultHabits);
    } finally {
      setIsLoading(false);
    }
  };

  const saveHabits = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (error) {
      console.error("Failed to save habits:", error);
    }
  };

  const addHabit = (name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    
    const newHabit: Habit = {
      id: Date.now().toString(),
      name: trimmedName,
      completed: false,
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((habit) =>
        habit.id === id ? { ...habit, completed: !habit.completed } : habit
      )
    );
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  return (
    <HabitContext.Provider
      value={{ habits, addHabit, toggleHabit, deleteHabit, isLoading }}
    >
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error("useHabits must be used within a HabitProvider");
  }
  return context;
}
