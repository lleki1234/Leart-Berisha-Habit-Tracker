import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { saveHabits as saveHabitsToSupabase, getHabits as getHabitsFromSupabase, deleteHabitFromSupabase, HabitRecord } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export type HabitCategory = "health" | "productivity" | "mindfulness" | "fitness" | "learning" | "social" | "other";

export const CATEGORY_COLORS: Record<HabitCategory, string> = {
  health: "#4CAF50",
  productivity: "#2196F3",
  mindfulness: "#9C27B0",
  fitness: "#FF5722",
  learning: "#FF9800",
  social: "#E91E63",
  other: "#607D8B",
};

export const CATEGORY_ICONS: Record<HabitCategory, string> = {
  health: "heart",
  productivity: "zap",
  mindfulness: "sun",
  fitness: "activity",
  learning: "book",
  social: "users",
  other: "star",
};

export const CATEGORY_LABELS: Record<HabitCategory, string> = {
  health: "Health",
  productivity: "Productivity",
  mindfulness: "Mindfulness",
  fitness: "Fitness",
  learning: "Learning",
  social: "Social",
  other: "Other",
};

export interface CompletionRecord {
  date: string;
  completed: boolean;
}

export interface HabitLocation {
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  notes: string;
  location: string;
  locationData?: HabitLocation;
  createdAt: string;
  completionHistory: CompletionRecord[];
  currentStreak: number;
  bestStreak: number;
}

export interface HabitStats {
  totalHabits: number;
  completedToday: number;
  completionRate: number;
  totalCurrentStreak: number;
  weeklyProgress: number[];
  longestStreak: number;
}

interface HabitContextType {
  habits: Habit[];
  addHabit: (name: string, category?: HabitCategory, notes?: string, location?: string, locationData?: HabitLocation) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  updateHabit: (id: string, updates: Partial<Pick<Habit, "name" | "category" | "notes" | "location" | "locationData">>) => void;
  getHabitById: (id: string) => Habit | undefined;
  isCompletedToday: (habit: Habit) => boolean;
  stats: HabitStats;
  isLoading: boolean;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

const STORAGE_KEY = "@daily_habits_v2";

const getDateString = (date: Date = new Date()): string => {
  return date.toISOString().split("T")[0];
};

const habitToSupabaseRecord = (habit: Habit, userId: string): HabitRecord => ({
  user_id: userId,
  habit_id: habit.id,
  name: habit.name,
  category: habit.category,
  notes: habit.notes,
  location: habit.location,
  location_data: habit.locationData,
  completion_history: habit.completionHistory,
  current_streak: habit.currentStreak,
  best_streak: habit.bestStreak,
  created_at: habit.createdAt,
});

const supabaseRecordToHabit = (record: HabitRecord): Habit => ({
  id: record.habit_id,
  name: record.name,
  category: record.category as HabitCategory,
  notes: record.notes || "",
  location: record.location || "",
  locationData: record.location_data,
  createdAt: record.created_at || getDateString(),
  completionHistory: record.completion_history || [],
  currentStreak: record.current_streak || 0,
  bestStreak: record.best_streak || 0,
});

const dedupeHistory = (history: CompletionRecord[]): CompletionRecord[] => {
  const seen = new Map<string, CompletionRecord>();
  for (const record of history) {
    seen.set(record.date, record);
  }
  return Array.from(seen.values());
};

const createDefaultHabits = (): Habit[] => {
  const today = getDateString();
  return [
    {
      id: "1",
      name: "Drink 8 glasses of water",
      category: "health",
      notes: "",
      location: "",
      createdAt: today,
      completionHistory: [],
      currentStreak: 0,
      bestStreak: 0,
    },
    {
      id: "2",
      name: "Study for 30 minutes",
      category: "learning",
      notes: "",
      location: "",
      createdAt: today,
      completionHistory: [],
      currentStreak: 0,
      bestStreak: 0,
    },
    {
      id: "3",
      name: "Exercise",
      category: "fitness",
      notes: "",
      location: "",
      createdAt: today,
      completionHistory: [],
      currentStreak: 0,
      bestStreak: 0,
    },
  ];
};

const calculateStreak = (history: CompletionRecord[]): { current: number; best: number } => {
  if (history.length === 0) return { current: 0, best: 0 };

  const completedDates = [...new Set(
    history
      .filter((r) => r.completed)
      .map((r) => r.date)
  )].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (completedDates.length === 0) return { current: 0, best: 0 };

  const today = getDateString();
  const yesterday = getDateString(new Date(Date.now() - 86400000));
  
  let currentStreak = 0;
  const mostRecent = completedDates[0];
  
  if (mostRecent === today || mostRecent === yesterday) {
    currentStreak = 1;
    let expectedDate = new Date(mostRecent);
    
    for (let i = 1; i < completedDates.length; i++) {
      expectedDate.setDate(expectedDate.getDate() - 1);
      const expectedDateString = getDateString(expectedDate);
      
      if (completedDates[i] === expectedDateString) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  let bestStreak = 0;
  let tempStreak = 1;
  
  for (let i = 1; i < completedDates.length; i++) {
    const currentDate = new Date(completedDates[i - 1]);
    const prevDate = new Date(completedDates[i]);
    const diffDays = Math.round((currentDate.getTime() - prevDate.getTime()) / 86400000);
    
    if (diffDays === 1) {
      tempStreak++;
    } else {
      bestStreak = Math.max(bestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  bestStreak = Math.max(bestStreak, tempStreak, currentStreak);

  return { current: currentStreak, best: bestStreak };
};

const getWeeklyProgress = (habits: Habit[]): number[] => {
  const result = [0, 0, 0, 0, 0, 0, 0];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateString = getDateString(date);
    const dayIndex = 6 - i;
    
    let completed = 0;
    habits.forEach((habit) => {
      const record = habit.completionHistory.find((r) => r.date === dateString);
      if (record?.completed) completed++;
    });
    
    result[dayIndex] = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;
  }
  
  return result;
};

export function HabitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id || "default_user";
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const isSaving = useRef(false);

  useEffect(() => {
    loadHabits();
  }, [userId]);

  useEffect(() => {
    if (!isLoading && habits.length > 0) {
      saveHabits();
    }
  }, [habits, isLoading]);

  const loadHabits = async () => {
    try {
      const supabaseHabits = await getHabitsFromSupabase(userId);
      
      if (supabaseHabits.length > 0) {
        const converted = supabaseHabits.map(supabaseRecordToHabit);
        setHabits(converted);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(converted));
      } else {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const migrated = parsed.map((h: any) => ({
            ...h,
            category: h.category || "other",
            notes: h.notes || "",
            location: h.location || "",
            createdAt: h.createdAt || getDateString(),
            completionHistory: h.completionHistory || [],
            currentStreak: h.currentStreak || 0,
            bestStreak: h.bestStreak || 0,
          }));
          setHabits(migrated);
        } else {
          const oldStored = await AsyncStorage.getItem("@daily_habits");
          if (oldStored) {
            const oldHabits = JSON.parse(oldStored);
            const migrated = oldHabits.map((h: any) => ({
              id: h.id,
              name: h.name,
              category: "other" as HabitCategory,
              notes: "",
              location: "",
              createdAt: getDateString(),
              completionHistory: h.completed
                ? [{ date: getDateString(), completed: true }]
                : [],
              currentStreak: h.completed ? 1 : 0,
              bestStreak: h.completed ? 1 : 0,
            }));
            setHabits(migrated);
          } else {
            setHabits(createDefaultHabits());
          }
        }
      }
    } catch (error) {
      console.error("Failed to load habits:", error);
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHabits(JSON.parse(stored));
      } else {
        setHabits(createDefaultHabits());
      }
    } finally {
      setIsLoading(false);
    }
  };

  const saveHabits = async () => {
    if (isSaving.current) return;
    isSaving.current = true;
    
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
      const records = habits.map((h) => habitToSupabaseRecord(h, userId));
      await saveHabitsToSupabase(userId, records);
    } catch (error) {
      console.error("Failed to save habits:", error);
    } finally {
      isSaving.current = false;
    }
  };

  const isCompletedToday = (habit: Habit): boolean => {
    const today = getDateString();
    const record = habit.completionHistory.find((r) => r.date === today);
    return record?.completed || false;
  };

  const addHabit = (name: string, category: HabitCategory = "other", notes: string = "", location: string = "", locationData?: HabitLocation) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: trimmedName,
      category,
      notes,
      location,
      locationData,
      createdAt: getDateString(),
      completionHistory: [],
      currentStreak: 0,
      bestStreak: 0,
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const toggleHabit = (id: string) => {
    const today = getDateString();
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) return habit;

        const existingIndex = habit.completionHistory.findIndex((r) => r.date === today);
        let newHistory: CompletionRecord[];

        if (existingIndex >= 0) {
          newHistory = habit.completionHistory.map((r, i) =>
            i === existingIndex ? { ...r, completed: !r.completed } : r
          );
        } else {
          newHistory = [...habit.completionHistory, { date: today, completed: true }];
        }

        const dedupedHistory = dedupeHistory(newHistory);
        const streaks = calculateStreak(dedupedHistory);

        return {
          ...habit,
          completionHistory: dedupedHistory,
          currentStreak: streaks.current,
          bestStreak: Math.max(habit.bestStreak, streaks.best),
        };
      })
    );
  };

  const deleteHabit = async (id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
    await deleteHabitFromSupabase(id);
  };

  const updateHabit = (id: string, updates: Partial<Pick<Habit, "name" | "category" | "notes" | "location" | "locationData">>) => {
    setHabits((prev) =>
      prev.map((habit) => (habit.id === id ? { ...habit, ...updates } : habit))
    );
  };

  const getHabitById = (id: string): Habit | undefined => {
    return habits.find((h) => h.id === id);
  };

  const stats = useMemo((): HabitStats => {
    const completedToday = habits.filter((h) => isCompletedToday(h)).length;
    const totalHabits = habits.length;
    const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
    const totalCurrentStreak = habits.reduce((sum, h) => sum + h.currentStreak, 0);
    const longestStreak = habits.reduce((max, h) => Math.max(max, h.bestStreak), 0);
    const weeklyProgress = getWeeklyProgress(habits);

    return {
      totalHabits,
      completedToday,
      completionRate,
      totalCurrentStreak,
      weeklyProgress,
      longestStreak,
    };
  }, [habits]);

  return (
    <HabitContext.Provider
      value={{
        habits,
        addHabit,
        toggleHabit,
        deleteHabit,
        updateHabit,
        getHabitById,
        isCompletedToday,
        stats,
        isLoading,
      }}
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
