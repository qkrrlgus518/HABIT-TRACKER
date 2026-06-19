"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Habit } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface HabitFormProps {
  onAdd?: (name: string, emoji: string) => void;
  onUpdate?: (id: string, name: string, emoji: string) => void;
  initialHabit?: Habit;
  trigger?: React.ReactNode;
  currentHabitCount?: number;
}

const EMOJIS = [
  "💧", "📖", "🏃", "🧘", "🍎", "💊", "💤", "🧹", "✍️", "🎸", "🌱", "💻",
  "☀️", "🍵", "🍳", "🚶", "🚲", "💪", "🥗", "🦷", "🚿", "🧖", "🧼", "🧴",
  "🧠", "🎨", "🎭", "🎮", "🧩", "🎧", "📸", "🎥", "🧸", "🐶", "🐱", "🦜",
  "🌸", "🌞", "🌙", "☁️", "🌊", "🔥", "⚡️", "🔋", "💡", "💰", "📈", "🎯",
  "🧘‍♂️", "🏋️", "🏊", "🏀", "⚽️", "🎾", "🏸", "🧗", "🛹", "⛸", "🎿", "🏄",
  "📵", "🚱", "🚭", "🧺", "🏠", "🏢", "🏫", "🎒", "👒", "👔", "👗", "👟"
];

export function HabitForm({ onAdd, onUpdate, initialHabit, trigger, currentHabitCount = 0 }: HabitFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialHabit?.name || "");
  const [selectedEmoji, setSelectedEmoji] = useState(initialHabit?.emoji || EMOJIS[0]);
  const { toast } = useToast();

  useEffect(() => {
    if (open && initialHabit) {
      setName(initialHabit.name);
      setSelectedEmoji(initialHabit.emoji);
    }
  }, [open, initialHabit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    if (initialHabit && onUpdate) {
      onUpdate(initialHabit.id, name, selectedEmoji);
      setOpen(false);
    } else if (onAdd) {
      if (currentHabitCount >= 10) {
        alert("습관은 최대 10개까지만 추가할 수 있습니다.");
        setOpen(false);
        return;
      }
      onAdd(name, selectedEmoji);
      setName("");
      setSelectedEmoji(EMOJIS[0]);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="fixed bottom-24 right-6 w-14 h-14 rounded-full shadow-lg p-0 bg-primary text-primary-foreground hover:scale-110 transition-transform">
            <Plus className="w-8 h-8" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-border">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline text-foreground">
              {initialHabit ? "습관 수정하기" : "새로운 습관 만들기"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">습관 이름</Label>
              <Input 
                id="name" 
                placeholder="예: 매일 물 2L 마시기" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="bg-background border-input text-foreground"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-foreground">아이콘 선택</Label>
              <ScrollArea className="h-[200px] w-full rounded-md border border-muted p-2 bg-background">
                <div className="grid grid-cols-6 gap-2">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSelectedEmoji(emoji)}
                      className={cn(
                        "w-10 h-10 flex items-center justify-center text-xl rounded-lg transition-all",
                        selectedEmoji === emoji ? "bg-primary scale-110 shadow-sm" : "bg-muted hover:bg-muted/80"
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              {initialHabit ? "저장하기" : "습관 추가하기"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}