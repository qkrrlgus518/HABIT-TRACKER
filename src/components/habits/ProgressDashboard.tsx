
"use client";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Flame } from "lucide-react";

interface ProgressDashboardProps {
  progress: number;
  completedCount: number;
  totalCount: number;
}

export function ProgressDashboard({ progress, completedCount, totalCount }: ProgressDashboardProps) {
  return (
    <Card className="border-none shadow-sm bg-primary/20 overflow-hidden">
      <CardContent className="p-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-3xl font-headline font-bold mb-1">
              오늘의 달성률
            </h2>
            <p className="text-muted-foreground text-sm font-medium">
              {totalCount}개 중 {completedCount}개 완료
            </p>
          </div>
          <div className="text-4xl font-headline font-black text-primary-foreground/80">
            {Math.round(progress)}%
          </div>
        </div>
        <Progress value={progress} className="h-3 bg-white/50" />
        
        <div className="mt-6 flex gap-4">
            <div className="flex-1 bg-white/40 rounded-xl p-3 flex items-center gap-3">
                <div className="p-2 bg-secondary rounded-lg">
                    <Flame className="w-5 h-5 text-secondary-foreground" />
                </div>
                <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">최고 스트리크</p>
                    <p className="text-lg font-headline font-bold">12일</p>
                </div>
            </div>
            <div className="flex-1 bg-white/40 rounded-xl p-3 flex items-center gap-3">
                <div className="p-2 bg-primary rounded-lg">
                    <div className="w-5 h-5 flex items-center justify-center font-bold text-primary-foreground">★</div>
                </div>
                <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">누적 완료</p>
                    <p className="text-lg font-headline font-bold">84회</p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
