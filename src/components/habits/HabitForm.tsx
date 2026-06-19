
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HabitFormProps {
  onAdd: (name: string, emoji: string) => void;
}

const EMOJIS = [
  "💧", "📖", "🏃", "🧘", "🍎", "💊", "💤", "🧹", "✍️", "🎸", "🌱", "💻",
  "☀️", "🍵", "🍳", "🚶", "🚲", "💪", "🥗", "🦷", "🚿", "🧖", "🧼", "🧴",
  "🧠", "🎨", "🎭", "🎮", "🧩", "🎧", "📸", "🎥", "🧸", "🐶", "🐱", "🦜",
  "🌸", "🌞", "🌙", "☁️", "🌊", "🔥", "⚡️", "🔋", "💡", "💰", "📈", "🎯",
  "🧘‍♂️", "🏋️", "🏊", "🏀", "⚽️", "🎾", "🏸", "🧗", "🛹", "⛸", "🎿", "🏄",
  "📵", "🚱", "🚭", "🧺", "🏠", "🏢", "🏫", "🎒", "👒", "👔", "👗", "👟"
];

export function HabitForm({ onAdd }: HabitFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJIS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name, selectedEmoji);
    setName("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-24 right-6 w-14 h-14 rounded-full shadow-lg p-0 bg-primary text-primary-foreground hover:scale-110 transition-transform">
          <Plus className="w-8 h-8" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline">새로운 습관 만들기</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">습관 이름</Label>
              <Input 
                id="name" 
                placeholder="예: 매일 물 2L 마시기" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-3">
              <Label>아이콘 선택</Label>
              <ScrollArea className="h-[200px] w-full rounded-md border p-2">
                <div className="grid grid-cols-6 gap-2">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSelectedEmoji(emoji)}
                      className={cn(
                        "w-10 h-10 flex items-center justify-center text-xl rounded-lg transition-all",
                        selectedEmoji === emoji ? "bg-primary scale-110 shadow-sm" : "bg-slate-100 hover:bg-slate-200"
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
              습관 추가하기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ');
}
