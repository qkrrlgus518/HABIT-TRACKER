
"use client";

import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { useHabits } from "@/hooks/use-habits";
import { ProgressDashboard } from "@/components/habits/ProgressDashboard";
import { HabitItem } from "@/components/habits/HabitItem";
import { HabitForm } from "@/components/habits/HabitForm";
import { WeeklyView } from "@/components/habits/WeeklyView";
import { BottomNav } from "@/components/navigation/BottomNav";
import { ViewType } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export default function HabitTrackerPage() {
  const { habits, logs, addHabit, deleteHabit, toggleHabit, getStreak, isLoaded } = useHabits();
  const [currentView, setCurrentView] = useState<ViewType>('daily');
  const [todayStr, setTodayStr] = useState("");

  useEffect(() => {
    setTodayStr(new Date().toISOString().split('T')[0]);
  }, []);

  const todayStats = useMemo(() => {
    if (habits.length === 0) return { progress: 0, completedCount: 0 };
    const todayLogs = logs.filter(l => l.date === todayStr);
    const completedCount = todayLogs.length;
    return {
      completedCount,
      progress: (completedCount / habits.length) * 100
    };
  }, [habits, logs, todayStr]);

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
            <p className="text-muted-foreground font-medium mt-1">
              {format(new Date(), 'M월 d일 EEEE', { locale: ko })}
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
        />
      </header>

      <section className="px-6 mt-6">
        <Tabs value={currentView} onValueChange={(v) => setCurrentView(v as ViewType)} className="w-full">
          <TabsList className="grid grid-cols-3 mb-6 bg-white border border-slate-100 p-1 rounded-xl shadow-sm">
            <TabsTrigger value="daily" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">오늘</TabsTrigger>
            <TabsTrigger value="weekly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">주간</TabsTrigger>
            <TabsTrigger value="monthly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">통계</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-4 focus-visible:outline-none">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-headline font-bold">오늘의 습관</h3>
                <span className="text-xs font-bold text-muted-foreground bg-slate-100 px-2 py-1 rounded-md uppercase tracking-tighter">Live Tracker</span>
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
            <WeeklyView habits={habits} logs={logs} />
          </TabsContent>

          <TabsContent value="monthly" className="focus-visible:outline-none">
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-100 shadow-sm">
                <div className="text-5xl mb-4">🏆</div>
                <h3 className="text-xl font-headline font-bold mb-2">월간 통계 준비중</h3>
                <p className="text-muted-foreground">곧 업데이트될 예정입니다. 습관을 계속 유지해주세요!</p>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <HabitForm onAdd={addHabit} />
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />
    </main>
  );
}
