
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Habit, HabitLog } from '@/lib/types';
import { differenceInDays, startOfDay } from 'date-fns';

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
    const habitLogs = logs
      .filter(l => l.habitId === habitId)
      .map(l => l.date)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentDate = new Date();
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

  const daysSinceStart = useMemo(() => {
    if (habits.length === 0) return 0;
    const earliestHabit = [...habits].sort((a, b) => a.createdAt - b.createdAt)[0];
    const startDate = startOfDay(new Date(earliestHabit.createdAt));
    const today = startOfDay(new Date());
    return differenceInDays(today, startDate) + 1;
  }, [habits]);

  const startDate = useMemo(() => {
    if (habits.length === 0) return new Date();
    const earliestHabit = [...habits].sort((a, b) => a.createdAt - b.createdAt)[0];
    return new Date(earliestHabit.createdAt);
  }, [habits]);

  return { 
    habits, 
    logs, 
    addHabit, 
    deleteHabit, 
    toggleHabit, 
    getStreak, 
    isLoaded,
    daysSinceStart,
    startDate
  };
}
