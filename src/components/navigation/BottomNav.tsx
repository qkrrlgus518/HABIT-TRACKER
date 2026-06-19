"use client";

import { Calendar, LayoutGrid, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewType } from "@/lib/types";

interface BottomNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  const navItems = [
    { id: 'daily', label: '오늘', icon: LayoutGrid },
    { id: 'weekly', label: '주간', icon: Calendar },
    { id: 'monthly', label: '월간', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border px-6 py-3 flex justify-between items-center z-40 md:hidden transition-colors duration-500">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as ViewType)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-300",
              isActive ? "text-primary-foreground" : "text-muted-foreground"
            )}
          >
            <div className={cn(
              "p-2 rounded-2xl transition-all duration-500",
              isActive && "bg-primary scale-110"
            )}>
              <Icon className={cn("w-6 h-6", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
            </div>
            <span className={cn("text-[10px] font-bold uppercase tracking-wider", isActive ? "opacity-100 text-foreground" : "opacity-0")}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}