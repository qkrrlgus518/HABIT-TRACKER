"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { format, addDays, subDays, isBefore, addYears } from "date-fns";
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
import { ChevronLeft, ChevronRight, Edit3, Instagram, Download, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function HabitTrackerPage() {
  const { 
    habits, logs, addHabit, updateHabit, deleteHabit, toggleHabit, getStreak, 
    isLoaded, daysSinceStart, startDate, nickname, motto, setNickname, setMotto,
    setCustomStartDate, restoreData, customStartDate
  } = useHabits();
  
  const { toast } = useToast();
  const [currentView, setCurrentView] = useState<ViewType>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);
  const [tempNickname, setTempNickname] = useState(nickname);
  const [tempMotto, setTempMotto] = useState(motto);
  const [pendingRestoreData, setPendingRestoreData] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const canGoNext = useMemo(() => {
    return isBefore(selectedDate, addYears(new Date(), 1));
  }, [selectedDate]);

  useEffect(() => {
    setTempNickname(nickname || "");
    setTempMotto(motto || "");
  }, [nickname, motto, editProfileOpen]);

  const handleProfileSave = () => {
    setNickname(tempNickname);
    setMotto(tempMotto);
    setEditProfileOpen(false);
  };

  const handleBackup = () => {
    const backupData = {
      version: "1.0",
      exportDate: format(new Date(), 'yyyy-MM-dd'),
      data: {
        habits,
        logs,
        nickname,
        motto,
        challengeStartDate: customStartDate
      }
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habit-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "백업 완료",
      description: "데이터가 성공적으로 백업되었습니다.",
    });
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.version && json.data) {
          setPendingRestoreData(json.data);
          setRestoreConfirmOpen(true);
        } else {
          throw new Error("Invalid format");
        }
      } catch (err) {
        toast({
          variant: "destructive",
          title: "복원 실패",
          description: "올바른 백업 파일 형식이 아닙니다.",
        });
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const executeRestore = () => {
    if (pendingRestoreData) {
      restoreData(pendingRestoreData);
      setRestoreConfirmOpen(false);
      setPendingRestoreData(null);
      setEditProfileOpen(false);
      toast({
        title: "복원 완료",
        description: "데이터가 성공적으로 복원되었습니다.",
      });
    }
  };

  const displayNickname = nickname.trim() || "나";
  const displayMotto = motto.trim() || "좌우명 입력하기";

  const handleDateClick = () => {
    setSelectedDate(new Date());
    toast({
      description: "오늘 날짜로 돌아왔습니다.",
    });
  };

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
    <main className="max-w-lg mx-auto min-h-screen bg-background pb-28 flex flex-col">
      <div className="flex-1">
        <header className="p-6 pt-16 pb-2">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-headline font-black leading-tight truncate">
                <span className="inline-block mr-1 text-foreground">
                  {displayNickname}
                </span>
                <span className="text-foreground">의 매일습관 챌린지</span>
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
                  <DialogTitle className="text-2xl font-headline text-foreground">설정</DialogTitle>
                  <DialogDescription>프로필과 데이터를 관리할 수 있습니다.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  <div className="space-y-4">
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
                    <Button onClick={handleProfileSave} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">저장하기</Button>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label className="text-foreground flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-muted-foreground" />
                      데이터 관리
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button variant="outline" onClick={handleBackup} className="flex items-center gap-2 border-border text-foreground hover:bg-muted">
                        <Download className="w-4 h-4" />
                        데이터 백업
                      </Button>
                      <Button variant="outline" onClick={handleRestoreClick} className="flex items-center gap-2 border-border text-foreground hover:bg-muted">
                        <Upload className="w-4 h-4" />
                        데이터 복원
                      </Button>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept=".json" 
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <ProgressDashboard 
            progress={todayStats.progress} 
            completedCount={todayStats.completedCount} 
            totalCount={habits.length}
            daysSinceStart={daysSinceStart}
            onUpdateStartDate={setCustomStartDate}
            currentStartDate={format(startDate, 'yyyy-MM-dd')}
          />
        </header>

        <section className="px-6 mt-6">
          <Tabs value={currentView} onValueChange={(v) => setCurrentView(v as ViewType)} className="w-full">
            <TabsList className="grid grid-cols-3 mb-6 bg-card border border-border p-1 h-11 rounded-xl shadow-sm items-center">
              <TabsTrigger 
                value="daily" 
                className="rounded-lg h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
              >
                일간
              </TabsTrigger>
              <TabsTrigger 
                value="weekly" 
                className="rounded-lg h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
              >
                주간
              </TabsTrigger>
              <TabsTrigger 
                value="monthly" 
                className="rounded-lg h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
              >
                월간
              </TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="space-y-4 focus-visible:outline-none">
              <div className="flex justify-between items-center px-2 mb-4">
                  <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setSelectedDate(subDays(selectedDate, 1))}
                      className="h-9 w-9 rounded-xl bg-card border-border shadow-sm"
                  >
                      <ChevronLeft className="w-5 h-5 text-foreground" />
                  </Button>
                  <button 
                    onClick={handleDateClick}
                    className="text-xl font-headline font-bold text-foreground hover:text-primary transition-colors"
                  >
                      {format(selectedDate, 'yyyy년 MM월 dd일')}
                  </button>
                  <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                      disabled={!canGoNext}
                      className="h-9 w-9 rounded-xl bg-card border-border shadow-sm"
                  >
                      <ChevronRight className="w-5 h-5 text-foreground" />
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
                      streak={getStreak(habit.id, todayStr)}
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
              <WeeklyView habits={habits} logs={logs} startDate={startDate} onDateClick={handleDateClick} />
            </TabsContent>

            <TabsContent value="monthly" className="focus-visible:outline-none">
              <MonthlyView habits={habits} logs={logs} startDate={startDate} onDateClick={handleDateClick} />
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

      <HabitForm onAdd={addHabit} currentHabitCount={habits.length} />
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />

      <AlertDialog open={restoreConfirmOpen} onOpenChange={setRestoreConfirmOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">데이터 복원 확인</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              현재 데이터가 모두 덮어쓰기 됩니다. <br/>정말 복원하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-background text-foreground border-border hover:bg-muted">취소</AlertDialogCancel>
            <AlertDialogAction onClick={executeRestore} className="bg-primary text-primary-foreground hover:bg-primary/90">복원하기</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
