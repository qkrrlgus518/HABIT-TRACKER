
"use client";

import { useState, useEffect } from 'react';
import type { Habit, HabitLog } from '@/lib/types';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedLogs = localStorage.getItem('habitLogs');
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('habits', JSON.stringify(habits));
    }
  }, [habits, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('habitLogs', JSON.stringify(logs));
    }
  }, [logs, isLoaded]);

  const addHabit = (name: string, emoji: string) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name,
      emoji,
      createdAt: Date.now(),
    };
    setHabits([...habits, newHabit]);
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
    setLogs(logs.filter(l => l.habitId !== id));
  };

  const toggleHabit = (habitId: string, date: string) => {
    setLogs(prev => {
      const existing = prev.find(l => l.habitId === habitId && l.date === date);
      if (existing) {
        return prev.filter(l => !(l.habitId === habitId && l.date === date));
      } else {
        return [...prev, { habitId, date, completed: true }];
      }
    });
  };

  const getStreak = (habitId: string) => {
    let streak = 0;
    const today = new Date();
    const habitLogs = logs
      .filter(l => l.habitId === habitId)
      .map(l => l.date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentDate = new Date();
    // Check if missed today, if so start from yesterday
    const todayStr = currentDate.toISOString().split('T')[0];
    if (!habitLogs.includes(todayStr)) {
        currentDate.setDate(currentDate.getDate() - 1);
    }

    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (habitLogs.includes(dateStr)) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  return { habits, logs, addHabit, deleteHabit, toggleHabit, getStreak, isLoaded };
}
