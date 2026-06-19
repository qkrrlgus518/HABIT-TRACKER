"use client";

import { useMemo, useState } from "react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  startOfWeek, 
  endOfWeek,
  addMonths,
  subMonths,
  isBefore,
  addYears
} from "date-fns";
import { ko } from "date-fns/locale";
import { Habit, HabitLog } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MonthlyViewProps {
  habits: Habit[];
  logs: HabitLog[];
  startDate: Date;
}

export function MonthlyView({ habits, logs, startDate: challengeStartDate }: MonthlyViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const monthData = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    
    const calendarStart = startOfWeek(start, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(end, { weekStartsOn: 1 });
    
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    
    return days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const dailyLogs = logs.filter(l => l.date === dateStr);
      
      const progress = habits.length > 0 
        ? Math.round((dailyLogs.length / habits.length) * 100) 
        : 0;
        
      return {
        date: day,
        progress,
        isCurrentMonth: isSameMonth(day, start),
        isToday: isToday(day)
      };
    });
  }, [habits, logs, currentMonth]);

  const successDaysCount = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });

    return days.reduce((count, day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const dailyLogs = logs.filter(l => l.date === dateStr);
      if (habits.length > 0 && dailyLogs.length === habits.length) {
        return count + 1;
      }
      return count;
    }, 0);
  }, [habits, logs, currentMonth]);

  const canGoNext = useMemo(() => {
    const limit = addYears(new Date(), 1);
    return isBefore(endOfMonth(currentMonth), limit);
  }, [currentMonth]);

  const weekHeaders = ["월", "화", "수", "목", "금", "토", "일"];

  const getIntensityClass = (progress: number) => {
    if (progress === 0) return "bg-muted/10 border-muted/20 text-muted-foreground";
    if (progress === 100) return "bg-primary border-primary glow-perfect text-primary-foreground";
    if (progress >= 76) return "bg-primary/80 border-primary/30 text-primary-foreground";
    if (progress >= 51) return "bg-primary/60 border-primary/30 text-primary-foreground";
    if (progress >= 26) return "bg-primary/40 border-primary/30 text-foreground";
    return "bg-primary/20 border-primary/30 text-foreground";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-2">
        <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="h-9 w-9 rounded-xl border-border bg-card shadow-sm"
        >
            <ChevronLeft className="w-5 h-5 text-foreground" />
        </Button>
        <h3 className="text-xl font-headline font-bold text-foreground">
          {format(currentMonth, 'yyyy년 M월', { locale: ko })}
        </h3>
        <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            disabled={!canGoNext}
            className="h-9 w-9 rounded-xl border-border bg-card shadow-sm"
        >
            <ChevronRight className="w-5 h-5 text-foreground" />
        </Button>
      </div>

      <div className="bg-card rounded-3xl p-6 shadow-sm border border-border">
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekHeaders.map(day => (
            <div key={day} className="text-center text-lg font-black text-muted-foreground uppercase tracking-tight">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-x-2 gap-y-4">
          {monthData.map((item, idx) => (
            <div 
              key={idx}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                !item.isCurrentMonth && "opacity-10 pointer-events-none"
              )}
            >
              <div className={cn(
                  "w-full aspect-square rounded-xl border flex flex-col items-center justify-center relative transition-all duration-300",
                  item.isCurrentMonth && getIntensityClass(item.progress),
                  item.isToday && item.progress !== 100 && "border-primary ring-2 ring-primary/20"
              )}>
                  <span className={cn(
                    "text-sm font-headline font-black leading-none mb-1",
                    item.isToday ? "underline decoration-2" : ""
                  )}>
                    {format(item.date, 'd')}
                  </span>
                  
                  {item.isCurrentMonth && habits.length > 0 && (
                      <span className="text-[9px] font-black tracking-tighter">
                          {item.progress}%
                      </span>
                  )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-muted/20 flex justify-around">
          <div className="text-center">
              <p className="text-[10px] font-black text-muted-foreground uppercase mb-1 tracking-wider">전체 습관</p>
              <p className="text-2xl font-headline font-black text-foreground">{habits.length}</p>
          </div>
          <div className="text-center">
              <p className="text-[10px] font-black text-muted-foreground uppercase mb-1 tracking-wider">이달의 성공</p>
              <p className="text-2xl font-headline font-black text-foreground">
                  {successDaysCount}<span className="text-sm ml-0.5">회</span>
              </p>
          </div>
        </div>
      </div>
    </div>
  );
}