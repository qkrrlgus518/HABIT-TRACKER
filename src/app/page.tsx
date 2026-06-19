"use client";

import { useState, useMemo, useEffect } from "react";
import { format, addDays, subDays, isAfter, isBefore, startOfDay, endOfDay, addYears } from "date-fns";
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
import { ChevronLeft, ChevronRight, Edit3, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: 'red', color: 'bg-[#fecaca]' },
  { id: 'orange', color: 'bg-[#ffedd5]' },
  { id: 'yellow', color: 'bg-[#fef9c3]' },
  { id: 'green', color: 'bg-[#dcfce7]' },
  { id: 'blue', color: 'bg-[#dbeafe]' },
  { id: 'indigo', color: 'bg-[#e0e7ff]' },
  { id: 'purple', color: 'bg-[#f3e8ff]' },
  { id: 'grey', color: 'bg-[#f3f4f6]' },
];

export default function HabitTrackerPage() {
  const { 
    habits, logs, addHabit, updateHabit, deleteHabit, toggleHabit, getStreak, 
    isLoaded, daysSinceStart, startDate, nickname, motto, theme, setNickname, setMotto, setTheme 
  } = useHabits();
  
  const [currentView, setCurrentView] = useState<ViewType>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [tempNickname, setTempNickname] = useState(nickname);
  const [tempMotto, setTempMotto] = useState(motto);
  const [tempTheme, setTempTheme] = useState(theme);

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

  useEffect(() => {
    setTempNickname(nickname);
    setTempMotto(motto);
    setTempTheme(theme);
  }, [nickname, motto, theme, editProfileOpen]);

  const handleProfileSave = () => {
    setNickname(tempNickname);
    setMotto(tempMotto);
    setTheme(tempTheme);
    setEditProfileOpen(false);
  };

  const displayNickname = nickname.trim() || "나";
  const displayMotto = motto.trim() || "좌우명 입력하기";

  if (!isLoaded) {
    return (
      <div className="max-w-lg mx-auto p-6 space-y-6 bg-background min-h-screen">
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
    <main className={cn(
      "max-w-lg mx-auto min-h-screen bg-background pb-28 flex flex-col transition-all duration-500",
      `theme-${theme}`
    )}>
      <div className="flex-1">
        <header className="p-6 pb-2">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-headline font-black text-foreground leading-tight truncate">
                <span className="text-primary-foreground">{displayNickname}</span>의 매일습관 챌린지
              </h1>
              <p className="text-muted-foreground text-sm font-medium mt-2 italic truncate">
                " {displayMotto} "
              </p>
            </div>
            <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full bg-card shadow-sm border-border ml-2 shrink-0">
                  <Edit3 className="w-5 h-5 text-muted-foreground" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline text-foreground">프로필 및 테마 설정</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="nickname" className="text-foreground">별명</Label>
                    <input 
                      id="nickname"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm text-foreground"
                      value={tempNickname} 
                      onChange={(e) => setTempNickname(e.target.value)} 
                      placeholder="별명을 입력하세요"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="motto" className="text-foreground">오늘의 문구 (좌우명)</Label>
                    <input 
                      id="motto"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm text-foreground"
                      value={tempMotto} 
                      onChange={(e) => setTempMotto(e.target.value)} 
                      placeholder="나를 자극하는 한마디"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground">테마 색상</Label>
                    <div className="flex flex-wrap gap-3 mt-1">
                      {THEMES.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setTempTheme(t.id)}
                          className={cn(
                            "w-8 h-8 rounded-full border-2 transition-all",
                            t.color,
                            tempTheme === t.id ? "border-foreground scale-110 shadow-md" : "border-transparent"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <Button onClick={handleProfileSave} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">저장하기</Button>
              </DialogContent>
            </Dialog>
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
            <TabsList className="grid grid-cols-3 mb-6 bg-card border border-border p-1 rounded-xl shadow-sm">
              <TabsTrigger value="daily" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">일간</TabsTrigger>
              <TabsTrigger value="weekly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">주간</TabsTrigger>
              <TabsTrigger value="monthly" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">월간</TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="space-y-4 focus-visible:outline-none">
              <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                      <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => setSelectedDate(subDays(selectedDate, 1))}
                          disabled={!canGoPrev}
                          className="h-8 w-8 rounded-full bg-card border-border shadow-sm"
                      >
                          <ChevronLeft className="w-4 h-4 text-foreground" />
                      </Button>
                      <h3 className="text-xl font-headline font-bold text-foreground">
                          {format(selectedDate, 'M/d 습관')}
                      </h3>
                      <Button 
                          variant="outline" 
                          size="icon" 
                          onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                          disabled={!canGoNext}
                          className="h-8 w-8 rounded-full bg-card border-border shadow-sm"
                      >
                          <ChevronRight className="w-4 h-4 text-foreground" />
                      </Button>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setSelectedDate(new Date())}
                    className="h-7 text-[10px] font-black uppercase tracking-tighter rounded-lg border-border text-muted-foreground hover:bg-muted"
                  >
                    오늘
                  </Button>
              </div>
              
              {habits.length === 0 ? (
                <div className="bg-card rounded-3xl p-10 text-center border-2 border-dashed border-border">
                  <p className="text-muted-foreground font-medium mb-4">아직 습관이 없네요.<br/>새로운 도전을 시작해보세요!</p>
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
                      onUpdate={updateHabit}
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
      </div>

      <footer className="mt-auto p-8 pt-10 text-center space-y-2">
        <p className="text-[10px] text-muted-foreground font-medium tracking-tight">
          Copyright © 2026. 잉여인갼. All rights reserved.
        </p>
        <div className="flex items-center justify-center gap-1">
          <a 
            href="https://www.instagram.com/dream404.gyan" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Instagram className="w-3 h-3" />
            <span className="text-[10px] font-medium uppercase tracking-tighter">문의사항 DM</span>
          </a>
        </div>
      </footer>

      <HabitForm onAdd={addHabit} />
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />
    </main>
  );
}