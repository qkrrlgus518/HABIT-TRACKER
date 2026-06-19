
export interface Habit {
  id: string;
  name: string;
  emoji: string;
  description?: string;
  createdAt: number;
}

export interface HabitLog {
  habitId: string;
  date: string; // ISO date string (YYYY-MM-DD)
  completed: boolean;
}

export type ViewType = 'daily' | 'weekly' | 'monthly';
