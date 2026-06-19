
"use client";

import { useState, useMemo, useEffect } from "react";
import { format, addDays, subDays, isSameDay, isAfter, isBefore, startOfDay, endOfDay, addYears } from "date-fns";
import { ko } from "date-fns/locale";
import { useHabits } from "@/hooks/use-habits";
import { ProgressDashboard } from "@/components/habits/ProgressDashboard";
import { HabitItem } from "@/components/habits/HabitItem";
import { HabitForm } from "@/components/habits/HabitForm";
import { WeeklyView } from "@/components/habits/WeeklyView";
import { MonthlyView } from "@/components/habits/MonthlyView";
import { BottomNav } from "@/components/navigation/BottomNav";
import { ViewType } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HabitTrackerPage() {
  const { habits, logs, addHabit, deleteHabit, toggleHabit, getStreak, isLoaded, daysSinceStart, startDate } = useHabits();
  const [currentView, setCurrentView] = useState<ViewType>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const todayStr = useMemo(() => format(selectedDate, 'yyyy-MM-dd'), [selectedDate]);

  const todayStats = useMemo(() => {
    if (habits.length === 0) return { progress: 0, completedCount: 0 };
    const dateLogs = logs.filter(l => l.date === todayStr);
    const completedCount = dateLogs.length;
    return {
      completedCount,
      progress: (completedCount / habits.length) * 100
    };
  }, [habits, logs, todayStr]);

  const canGoPrev = useMemo(() => {
    return isAfter(startOfDay(selectedDate), startOfDay(startDate));
  }, [selectedDate, startDate]);

  const canGoNext = useMemo(() => {
    return isBefore(endOfDay(selectedDate), endOfDay(addYears(new Date(), 1)));
  }, [selectedDate]);

  if (!isLoaded) {
    return (
      <div className="max-w-lg mx-auto p-6 space-y-6">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-lg mx-auto min-h-screen bg-slate-50/50 pb-20">
      <header className="p-6 pb-2">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-headline font-black text-slate-800">
              매일습관
            </h1>
            <p className="text-muted-foreground font-bold mt-1">
              {format(selectedDate, 'M월 d일 EEEE', { locale: ko })}
            </p>
          </div>
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-2xl">
            ✨
          </div>
        </div>

        <ProgressDashboard 
          progress={todayStats.progress} 
          completedCount={todayStats.completedCount} 
          totalCount={habits.length}
          daysSinceStart={daysSinceStart}
        />
      </header>

      <section className="px-6 mt-6">
        <Tabs value={currentView} onValueChange={(v) => setCurrentView(v as ViewType)} className="w-full">
          <TabsList className="grid grid-cols-3 mb-6 bg-white border border-slate-100 p-1 rounded-xl shadow-sm">
            <TabsTrigger value="daily" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">오늘</TabsTrigger>
            <TabsTrigger value="weekly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">주간</TabsTrigger>
            <TabsTrigger value="monthly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">월간</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-4 focus-visible:outline-none">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setSelectedDate(subDays(selectedDate, 1))}
                        disabled={!canGoPrev}
                        className="h-8 w-8 rounded-full bg-white border border-slate-100 shadow-sm"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <h3 className="text-xl font-headline font-bold">
                        {isSameDay(selectedDate, new Date()) ? '오늘의 습관' : format(selectedDate, 'M/d 습관')}
                    </h3>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                        disabled={!canGoNext}
                        className="h-8 w-8 rounded-full bg-white border border-slate-100 shadow-sm"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                </div>
                <span className="text-xs font-bold text-muted-foreground bg-slate-100 px-2 py-1 rounded-md tracking-tighter">Live Tracker</span>
            </div>
            
            {habits.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium mb-4">아직 습관이 없네요.<br/>새로운 도전을 시작해보세요!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {habits.map((habit) => (
                  <HabitItem
                    key={habit.id}
                    id={habit.id}
                    name={habit.name}
                    emoji={habit.emoji}
                    streak={getStreak(habit.id)}
                    completed={logs.some(l => l.habitId === habit.id && l.date === todayStr)}
                    onToggle={() => toggleHabit(habit.id, todayStr)}
                    onDelete={() => deleteHabit(habit.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="weekly" className="focus-visible:outline-none">
            <WeeklyView habits={habits} logs={logs} startDate={startDate} />
          </TabsContent>

          <TabsContent value="monthly" className="focus-visible:outline-none">
            <MonthlyView habits={habits} logs={logs} startDate={startDate} />
          </TabsContent>
        </Tabs>
      </section>

      <HabitForm onAdd={addHabit} />
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />
    </main>
  );
}
