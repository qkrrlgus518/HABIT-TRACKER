"use client";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface ProgressDashboardProps {
  progress: number;
  completedCount: number;
  totalCount: number;
  daysSinceStart: number;
  onUpdateStartDate?: (date: string) => void;
  currentStartDate?: string;
}

export function ProgressDashboard({ 
  progress, 
  completedCount, 
  totalCount, 
  daysSinceStart,
  onUpdateStartDate,
  currentStartDate 
}: ProgressDashboardProps) {
  const [tempDate, setTempDate] = useState(currentStartDate || "");
  const [open, setOpen] = useState(false);

  const handleDateSave = () => {
    if (onUpdateStartDate && tempDate) {
      onUpdateStartDate(tempDate);
      setOpen(false);
    }
  };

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
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <div className="w-full bg-primary rounded-2xl p-4 flex flex-col items-center justify-center shadow-lg shadow-primary/20 cursor-pointer hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-3 mb-1">
                  <div className="p-2 bg-background/20 rounded-xl">
                    <CalendarDays className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <p className="text-[10px] uppercase font-black text-primary-foreground/70 tracking-widest">CHALLENGE DAY</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-headline font-black text-primary-foreground leading-none">
                    챌린지 <span className="text-2xl text-primary-foreground">{daysSinceStart}</span>일차
                  </p>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-2xl font-headline text-foreground">챌린지 시작일 설정</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date" className="text-foreground">시작 날짜</Label>
                  <Input 
                    id="start-date"
                    type="date"
                    className="bg-background border-input text-foreground"
                    value={tempDate} 
                    onChange={(e) => setTempDate(e.target.value)} 
                  />
                  <p className="text-xs text-muted-foreground mt-1">오늘이 1일차라면 오늘 날짜를 선택하세요.</p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleDateSave} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">저장하기</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
