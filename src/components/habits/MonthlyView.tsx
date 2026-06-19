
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
  isAfter,
  startOfDay,
  endOfDay,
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

  const canGoPrev = useMemo(() => {
    return isAfter(startOfDay(startOfMonth(currentMonth)), startOfDay(challengeStartDate));
  }, [currentMonth, challengeStartDate]);

  const canGoNext = useMemo(() => {
    const limit = addYears(new Date(), 1);
    return isBefore(endOfDay(endOfMonth(currentMonth)), endOfDay(limit));
  }, [currentMonth]);

  const weekHeaders = ["월", "화", "수", "목", "금", "토", "일"];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            disabled={!canGoPrev}
            className="h-9 w-9 rounded-xl border border-slate-100"
        >
            <ChevronLeft className="w-5 h-5" />
        </Button>
        <h3 className="text-xl font-headline font-black text-slate-800">
          {format(currentMonth, 'yyyy년 M월', { locale: ko })}
        </h3>
        <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            disabled={!canGoNext}
            className="h-9 w-9 rounded-xl border border-slate-100"
        >
            <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekHeaders.map(day => (
          <div key={day} className="text-center text-[11px] font-black text-slate-400 uppercase tracking-widest">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {monthData.map((item, idx) => (
          <div 
            key={idx}
            className={cn(
              "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all border",
              !item.isCurrentMonth && "opacity-10 border-transparent",
              item.isCurrentMonth && "border-slate-50",
              item.isToday && "border-primary bg-primary/5",
              item.progress === 100 && item.isCurrentMonth && "glow-perfect"
            )}
          >
            <span className={cn(
              "text-sm font-headline font-black mb-0.5",
              item.isToday ? "text-primary-foreground" : "text-slate-700"
            )}>
              {format(item.date, 'd')}
            </span>
            
            {item.isCurrentMonth && habits.length > 0 && (
                <span className={cn(
                    "text-[8px] font-black tracking-tighter",
                    item.progress === 100 ? "text-yellow-600" : "text-slate-400"
                )}>
                    {item.progress}%
                </span>
            )}
            
            {item.progress === 100 && item.isCurrentMonth && (
                <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-yellow-400 rounded-full shadow-[0_0_8px_rgba(234,179,8,1)]" />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-50 flex justify-around">
        <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">전체 습관</p>
            <p className="text-2xl font-headline font-black text-slate-800">{habits.length}</p>
        </div>
        <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">이달의 성공</p>
            <p className="text-2xl font-headline font-black text-slate-800">
                {logs.filter(l => {
                    const d = new Date(l.date);
                    return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
                }).length}<span className="text-sm ml-0.5">회</span>
            </p>
        </div>
      </div>
    </div>
  );
}
