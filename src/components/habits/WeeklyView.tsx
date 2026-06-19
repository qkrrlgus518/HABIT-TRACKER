
"use client";

import { useState, useMemo } from "react";
import { Habit, HabitLog } from "@/lib/types";
import { format, startOfWeek, addDays, isSameDay, subWeeks, addWeeks, isBefore, startOfDay, endOfDay, addYears, isAfter } from "date-fns";
import { ko } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WeeklyViewProps {
  habits: Habit[];
  logs: HabitLog[];
  startDate: Date;
}

// 공통 그리드 레이아웃 정의: 아이콘(3rem) + 7일(1fr씩)
const WEEKLY_GRID_CLASS = "grid grid-cols-[3rem_repeat(7,1fr)] gap-2";

export function WeeklyView({ habits, logs, startDate }: WeeklyViewProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(currentWeekStart, i));
  }, [currentWeekStart]);

  const canGoPrev = useMemo(() => {
    return isAfter(startOfDay(currentWeekStart), startOfDay(startDate));
  }, [currentWeekStart, startDate]);

  const canGoNext = useMemo(() => {
    const limit = addYears(new Date(), 1);
    return isBefore(endOfDay(currentWeekStart), endOfDay(limit));
  }, [currentWeekStart]);

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">📅</div>
        <p className="text-muted-foreground font-medium">아직 등록된 습관이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setCurrentWeekStart(subWeeks(currentWeekStart, 1))}
            disabled={!canGoPrev}
            className="flex items-center gap-1 font-bold text-slate-500 bg-white border border-slate-100 rounded-xl"
          >
              <ChevronLeft className="w-4 h-4" />
              이전
          </Button>
          <span className="font-headline font-bold text-slate-800 bg-white px-4 py-1.5 rounded-full border border-slate-100 shadow-sm text-sm">
            {format(weekDays[0], 'M월 d일')} - {format(weekDays[6], 'M월 d일')}
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))}
            disabled={!canGoNext}
            className="flex items-center gap-1 font-bold text-slate-500 bg-white border border-slate-100 rounded-xl"
          >
              다음
              <ChevronRight className="w-4 h-4" />
          </Button>
      </div>

      {/* 날짜 헤더: px-3을 주어 CardContent p-3과 내부 너비를 동일하게 맞춤 */}
      <div className={cn(WEEKLY_GRID_CLASS, "px-3 mb-2")}>
        <div className="w-12"></div> {/* 아이콘 컬럼 비움 */}
        {weekDays.map((day) => (
          <div key={day.toString()} className="text-center flex flex-col items-center justify-center">
            <div className="text-[10px] font-black text-muted-foreground uppercase leading-none mb-1">
              {format(day, 'E', { locale: ko })}
            </div>
            <div className={cn(
                "text-sm font-headline font-bold w-8 h-8 flex items-center justify-center transition-all rounded-full",
                isSameDay(day, new Date()) ? "text-primary-foreground bg-primary shadow-sm" : "text-slate-700"
            )}>
                {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {habits.map((habit) => (
          <Card key={habit.id} className="border-none shadow-sm bg-white overflow-hidden rounded-2xl">
            <CardContent className="p-3">
              <div className={cn(WEEKLY_GRID_CLASS, "items-center")}>
                {/* 아이콘 컬럼 (3rem) */}
                <div className="text-center text-2xl w-12 flex justify-center items-center h-10">
                  {habit.emoji}
                </div>
                
                {/* 7일 체크박스 컬럼들 */}
                {weekDays.map((day) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const isCompleted = logs.some(l => l.habitId === habit.id && l.date === dateStr);
                  return (
                    <div 
                      key={dateStr}
                      className={cn(
                        "aspect-square rounded-xl flex items-center justify-center transition-all border-2",
                        isCompleted 
                          ? "bg-secondary border-transparent shadow-inner" 
                          : "bg-slate-50 border-slate-100"
                      )}
                    >
                      {isCompleted ? (
                        <div className="text-sm font-bold">✅</div>
                      ) : (
                        <div className="w-2 h-2 bg-slate-200 rounded-full opacity-50" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
