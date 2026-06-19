"use client";

import { useState, useMemo } from "react";
import { Habit, HabitLog } from "@/lib/types";
import { format, startOfWeek, addDays, isSameDay, subWeeks, addWeeks, isBefore, addYears } from "date-fns";
import { ko } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const WEEKLY_GRID_CLASS = "grid grid-cols-[3rem_repeat(7,1fr)] gap-2";

interface WeeklyViewProps {
  habits: Habit[];
  logs: HabitLog[];
  startDate: Date;
  onDateClick?: () => void;
}

export function WeeklyView({ habits, logs, startDate, onDateClick }: WeeklyViewProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(currentWeekStart, i));
  }, [currentWeekStart]);

  const canGoNext = useMemo(() => {
    const limit = addYears(new Date(), 1);
    return isBefore(currentWeekStart, limit);
  }, [currentWeekStart]);

  const handleResetToToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
    if (onDateClick) onDateClick();
  };

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4 text-primary">📅</div>
        <p className="text-muted-foreground font-medium">아직 등록된 습관이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-2 mb-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentWeekStart(subWeeks(currentWeekStart, 1))}
            className="h-9 w-9 rounded-xl border-border bg-card shadow-sm"
          >
              <ChevronLeft className="w-5 h-5 text-foreground" />
          </Button>
          <button 
            onClick={handleResetToToday}
            className="font-headline font-bold text-foreground text-xl hover:text-primary transition-colors"
          >
            {format(weekDays[0], 'MM월 dd일')} ~ {format(weekDays[6], 'MM월 dd일')}
          </button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentWeekStart(addWeeks(currentWeekStart, 1))}
            disabled={!canGoNext}
            className="h-9 w-9 rounded-xl border-border bg-card shadow-sm"
          >
              <ChevronRight className="w-5 h-5 text-foreground" />
          </Button>
      </div>

      <div className={cn(WEEKLY_GRID_CLASS, "px-3 mb-2")}>
        <div className="w-12"></div>
        {weekDays.map((day) => (
          <div key={day.toString()} className="text-center flex flex-col items-center justify-center">
            <div className="text-[10px] font-black text-muted-foreground uppercase leading-none mb-1">
              {format(day, 'E', { locale: ko })}
            </div>
            <div className={cn(
                "text-sm font-headline font-bold w-8 h-8 flex items-center justify-center transition-all rounded-full",
                isSameDay(day, new Date()) ? "text-primary-foreground bg-primary shadow-sm" : "text-foreground"
            )}>
                {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {habits.map((habit) => (
          <Card key={habit.id} className="border-none shadow-sm bg-card overflow-hidden rounded-2xl">
            <CardContent className="p-3">
              <div className={cn(WEEKLY_GRID_CLASS, "items-center")}>
                <div className="text-center text-2xl w-12 flex justify-center items-center h-10">
                  {habit.emoji}
                </div>
                
                {weekDays.map((day) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const isCompleted = logs.some(l => l.habitId === habit.id && l.date === dateStr);
                  return (
                    <div 
                      key={dateStr}
                      className={cn(
                        "aspect-square rounded-xl flex items-center justify-center transition-all border-2",
                        isCompleted 
                          ? "bg-primary border-transparent shadow-inner" 
                          : "bg-muted/50 border-muted"
                      )}
                    >
                      {isCompleted ? (
                        <div className="text-sm font-bold text-primary-foreground">✅</div>
                      ) : (
                        <div className="w-2 h-2 bg-muted rounded-full opacity-50" />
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