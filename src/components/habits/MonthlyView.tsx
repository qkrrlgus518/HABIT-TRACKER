
"use client";

import { useMemo } from "react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  getDay, 
  startOfWeek, 
  endOfWeek 
} from "date-fns";
import { ko } from "date-fns/locale";
import { Habit, HabitLog } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MonthlyViewProps {
  habits: Habit[];
  logs: HabitLog[];
}

export function MonthlyView({ habits, logs }: MonthlyViewProps) {
  const today = new Date();
  
  const monthData = useMemo(() => {
    const start = startOfMonth(today);
    const end = endOfMonth(today);
    
    // Get the full calendar grid (including leading/trailing days from other months)
    const calendarStart = startOfWeek(start, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(end, { weekStartsOn: 1 });
    
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    
    return days.map(day => {
      const dateStr = day.toISOString().split('T')[0];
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
  }, [habits, logs, today]);

  const weekHeaders = ["월", "화", "수", "목", "금", "토", "일"];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-headline font-bold">
          {format(today, 'yyyy년 M월', { locale: ko })}
        </h3>
        <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
            <span className="text-xs font-medium text-slate-500">100% 달성</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekHeaders.map(day => (
          <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase">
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
              !item.isCurrentMonth && "opacity-20 border-transparent",
              item.isCurrentMonth && "border-slate-50",
              item.isToday && "border-primary bg-primary/5",
              item.progress === 100 && item.isCurrentMonth && "glow-perfect"
            )}
          >
            <span className={cn(
              "text-sm font-headline font-bold mb-0.5",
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
                <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-yellow-400 rounded-full" />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-50 flex justify-around">
        <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">총 습관</p>
            <p className="text-xl font-headline font-bold">{habits.length}</p>
        </div>
        <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">이번달 완료</p>
            <p className="text-xl font-headline font-bold">
                {logs.filter(l => isSameMonth(new Date(l.date), today)).length}회
            </p>
        </div>
      </div>
    </div>
  );
}
