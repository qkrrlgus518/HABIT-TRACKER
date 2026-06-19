
"use client";

import { Habit, HabitLog } from "@/lib/types";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { ko } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface WeeklyViewProps {
  habits: Habit[];
  logs: HabitLog[];
}

export function WeeklyView({ habits, logs }: WeeklyViewProps) {
  const today = new Date();
  // weekStartsOn: 1 for Monday
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startOfWeek(today, { weekStartsOn: 1 }), i));

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">📅</div>
        <p className="text-muted-foreground font-medium">아직 등록된 습관이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      <div className="grid grid-cols-8 gap-1 mb-2">
        <div className="col-span-1"></div>
        {weekDays.map((day) => (
          <div key={day.toString()} className="text-center">
            <div className="text-[10px] font-bold text-muted-foreground uppercase">{format(day, 'E', { locale: ko })}</div>
            <div className={cn(
                "text-sm font-headline font-bold mt-1",
                isSameDay(day, today) && "text-primary-foreground bg-primary rounded-full w-6 h-6 flex items-center justify-center mx-auto"
            )}>
                {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {habits.map((habit) => (
          <Card key={habit.id} className="border-none shadow-sm bg-white overflow-hidden">
            <CardContent className="p-4 flex items-center gap-2">
              <div className="w-12 text-center text-xl shrink-0">{habit.emoji}</div>
              <div className="grid grid-cols-7 gap-1 flex-1">
                {weekDays.map((day) => {
                  const dateStr = day.toISOString().split('T')[0];
                  const isCompleted = logs.some(l => l.habitId === habit.id && l.date === dateStr);
                  return (
                    <div 
                      key={dateStr}
                      className={cn(
                        "aspect-square rounded-lg flex items-center justify-center transition-all",
                        isCompleted ? "bg-secondary text-secondary-foreground" : "bg-slate-50"
                      )}
                    >
                      {isCompleted && <div className="w-1.5 h-1.5 bg-secondary-foreground rounded-full" />}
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
