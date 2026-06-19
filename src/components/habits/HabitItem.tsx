
"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Flame, MoreHorizontal, Trash2, Edit2 } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { HabitForm } from "./HabitForm";
import { Habit } from "@/lib/types";

interface HabitItemProps {
  id: string;
  name: string;
  emoji: string;
  streak: number;
  completed: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (id: string, name: string, emoji: string) => void;
}

export function HabitItem({ 
  id,
  name, 
  emoji, 
  streak, 
  completed, 
  onToggle, 
  onDelete,
  onUpdate
}: HabitItemProps) {
  const habit: Habit = { id, name, emoji, createdAt: 0 };

  return (
    <div className={cn(
      "group relative flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 habit-item-enter",
      completed 
        ? "bg-secondary/30 shadow-none border-transparent" 
        : "bg-white shadow-sm border border-slate-100 hover:shadow-md"
    )}>
      <div 
        onClick={onToggle}
        className={cn(
          "w-12 h-12 flex items-center justify-center text-2xl rounded-xl transition-all duration-300 habit-check-anim cursor-pointer",
          completed ? "bg-secondary text-secondary-foreground" : "bg-slate-50 text-slate-400"
        )}
      >
        {emoji}
      </div>

      <div className="flex-1 min-w-0" onClick={onToggle}>
        <h3 className={cn(
          "font-semibold text-lg truncate transition-all",
          completed && "text-muted-foreground line-through decoration-2"
        )}>
          {name}
        </h3>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Flame className={cn("w-3.5 h-3.5", streak > 0 ? "text-orange-500 fill-orange-500" : "text-slate-300")} />
          <span className="text-xs font-medium text-muted-foreground">
            {streak}일 연속 달성 중
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Checkbox 
          checked={completed} 
          onCheckedChange={onToggle}
          className={cn(
            "w-6 h-6 border-2 transition-all duration-300",
            completed ? "bg-primary border-primary text-primary-foreground" : "border-slate-200"
          )}
        />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 text-slate-400 hover:text-slate-600 outline-none">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <HabitForm 
              initialHabit={habit} 
              onUpdate={onUpdate}
              trigger={
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <Edit2 className="w-4 h-4 mr-2" />
                  수정하기
                </DropdownMenuItem>
              }
            />
            <DropdownMenuItem onClick={onDelete} className="text-destructive font-medium">
              <Trash2 className="w-4 h-4 mr-2" />
              삭제하기
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
