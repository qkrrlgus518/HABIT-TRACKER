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
            <div className="w-full bg-background/40 rounded-2xl p-3 flex items-center justify-center gap-3 border border-background/20">
                <div className="p-2 bg-primary rounded-xl shadow-sm transition-colors duration-500">
                    <CalendarDays className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="text-center">
                    <p className="text-[9px] uppercase font-black text-primary-foreground/60 tracking-widest mb-0.5">CHALLENGE DAY</p>
                    <p className="text-lg font-headline font-black text-primary-foreground">
                        챌린지 <span className="text-xl text-foreground">{daysSinceStart}</span>일차
                    </p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}