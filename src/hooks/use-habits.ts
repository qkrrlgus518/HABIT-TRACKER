
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Habit, HabitLog } from '@/lib/types';
import { differenceInDays, startOfDay, format } from 'date-fns';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [nickname, setNickname] = useState<string>("");
  const [motto, setMotto] = useState<string>("");
  const [theme, setTheme] = useState<string>("blue");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedLogs = localStorage.getItem('habitLogs');
    const savedNickname = localStorage.getItem('nickname');
    const savedMotto = localStorage.getItem('motto');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedNickname !== null) setNickname(savedNickname);
    if (savedMotto !== null) setMotto(savedMotto);
    if (savedTheme) setTheme(savedTheme);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('habits', JSON.stringify(habits));
      localStorage.setItem('habitLogs', JSON.stringify(logs));
      localStorage.setItem('nickname', nickname);
      localStorage.setItem('motto', motto);
      localStorage.setItem('theme', theme);
    }
  }, [habits, logs, nickname, motto, theme, isLoaded]);

  const addHabit = (name: string, emoji: string) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name,
      emoji,
      createdAt: Date.now(),
    };
    setHabits([...habits, newHabit]);
  };

  const updateHabit = (id: string, name: string, emoji: string) => {
    setHabits(habits.map(h => h.id === id ? { ...h, name, emoji } : h));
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
      .map(l => l.date);

    let checkDate = new Date();
    const todayStr = format(checkDate, 'yyyy-MM-dd');
    if (!habitLogs.includes(todayStr)) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      if (habitLogs.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const daysSinceStart = useMemo(() => {
    if (habits.length === 0) return 1;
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
    nickname,
    motto,
    theme,
    setNickname,
    setMotto,
    setTheme,
    addHabit, 
    updateHabit,
    deleteHabit, 
    toggleHabit, 
    getStreak, 
    isLoaded,
    daysSinceStart,
    startDate
  };
}
