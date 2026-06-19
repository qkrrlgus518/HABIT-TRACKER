"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Habit, HabitLog } from '@/lib/types';
import { differenceInDays, startOfDay, format, subDays, parseISO } from 'date-fns';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [nickname, setNickname] = useState<string>("");
  const [motto, setMotto] = useState<string>("");
  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedLogs = localStorage.getItem('habitLogs');
    const savedNickname = localStorage.getItem('nickname');
    const savedMotto = localStorage.getItem('motto');
    const savedStartDate = localStorage.getItem('challengeStartDate');
    
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedNickname !== null) setNickname(savedNickname);
    if (savedMotto !== null) setMotto(savedMotto);
    if (savedStartDate) setCustomStartDate(savedStartDate);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('habits', JSON.stringify(habits));
      localStorage.setItem('habitLogs', JSON.stringify(logs));
      localStorage.setItem('nickname', nickname);
      localStorage.setItem('motto', motto);
      if (customStartDate) {
        localStorage.setItem('challengeStartDate', customStartDate);
      }
    }
  }, [habits, logs, nickname, motto, customStartDate, isLoaded]);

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

  const getStreak = (habitId: string, targetDateStr?: string) => {
    const habitLogs = logs
      .filter(l => l.habitId === habitId && l.completed)
      .map(l => l.date);

    if (habitLogs.length === 0) return 0;

    let streak = 0;
    let checkDate = targetDateStr ? parseISO(targetDateStr) : new Date();
    
    // Check if the target day was completed
    const targetDateFormatted = format(checkDate, 'yyyy-MM-dd');
    if (!habitLogs.includes(targetDateFormatted)) {
      // If today is not completed, we check if yesterday was completed to keep the streak visual
      const yesterday = subDays(checkDate, 1);
      const yesterdayFormatted = format(yesterday, 'yyyy-MM-dd');
      if (!habitLogs.includes(yesterdayFormatted)) return 0;
      // If yesterday was completed, we start calculating from yesterday
      checkDate = yesterday;
    }

    while (true) {
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      if (habitLogs.includes(dateStr)) {
        streak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const restoreData = (data: any) => {
    if (data.habits) setHabits(data.habits);
    if (data.logs) setLogs(data.logs);
    if (data.nickname !== undefined) setNickname(data.nickname);
    if (data.motto !== undefined) setMotto(data.motto);
    if (data.challengeStartDate !== undefined) setCustomStartDate(data.challengeStartDate);
  };

  const startDate = useMemo(() => {
    if (customStartDate) return parseISO(customStartDate);
    if (habits.length === 0) return new Date();
    const earliestHabit = [...habits].sort((a, b) => a.createdAt - b.createdAt)[0];
    return earliestHabit ? new Date(earliestHabit.createdAt) : new Date();
  }, [habits, customStartDate]);

  const daysSinceStart = useMemo(() => {
    const start = startOfDay(startDate);
    const today = startOfDay(new Date());
    return differenceInDays(today, start) + 1;
  }, [startDate]);

  return { 
    habits, 
    logs, 
    nickname,
    motto,
    setNickname,
    setMotto,
    customStartDate,
    setCustomStartDate,
    addHabit, 
    updateHabit,
    deleteHabit, 
    toggleHabit, 
    getStreak, 
    restoreData,
    isLoaded,
    daysSinceStart,
    startDate
  };
}
