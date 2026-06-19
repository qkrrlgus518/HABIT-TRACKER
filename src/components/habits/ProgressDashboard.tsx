
"use client";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

interface ProgressDashboardProps {
  progress: number;
  completedCount: number;
  totalCount: number;
  daysSinceStart: number;
}

export function ProgressDashboard({ progress, completedCount, totalCount, daysSinceStart }: ProgressDashboardProps) {
  return (
    <Card className="border-none shadow-sm bg-primary/20 overflow-hidden transition-colors duration-500">
      <CardContent className="p-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-xl font-headline font-bold mb-1 text-foreground">
              오늘의 달성률
            </h2>
            <p className="text-muted-foreground text-xs font-medium">
              {totalCount}개 중 {completedCount}개 완료
            </p>
          </div>
          <div className="text-2xl font-headline font-black text-primary-foreground/80">
            {Math.round(progress)}%
          </div>
        </div>
        <Progress value={progress} className="h-2.5 bg-background/50" />
        
        <div className="mt-6">
            <div className="w-full bg-primary rounded-2xl p-4 grid grid-cols-[1fr_auto_1fr] items-center shadow-lg shadow-primary/20">
                <div className="flex justify-end pr-4">
                    <div className="p-2 bg-background/20 rounded-xl">
                        <CalendarDays className="w-5 h-5 text-primary-foreground" />
                    </div>
                </div>
                <div className="text-center">
                    <p className="text-[10px] uppercase font-black text-primary-foreground/70 tracking-widest mb-1">CHALLENGE DAY</p>
                    <p className="text-lg font-headline font-black text-primary-foreground leading-none">
                        챌린지 <span className="text-2xl text-primary-foreground">{daysSinceStart}</span>일차
                    </p>
                </div>
                <div className="pl-4">
                  {/* Balanced spacer for centering the middle content */}
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
