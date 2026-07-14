export type TaskStatus = 'backlog' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedTime: number; // in hours
  createdAt: string;
  updatedAt: string;
}

export interface Snippet {
  id: number;
  title: string;
  description: string;
  code: string;
  language: string;
  tags: string[];
  createdAt: string;
}

export interface FocusSession {
  id: number;
  taskId: number | null;
  taskTitle: string | null;
  duration: number; // in seconds
  completedAt: string;
}

export type ActivityType = 'task' | 'snippet' | 'focus';

export interface ActivityLog {
  id: number;
  type: ActivityType;
  description: string;
  createdAt: string;
}

export interface DashboardStats {
  completedTasks: number;
  totalTasks: number;
  totalFocusTime: number; // in seconds
  totalSnippets: number;
  codingStreak: number; // in days
  tasksByStatus: {
    backlog: number;
    in_progress: number;
    review: number;
    done: number;
  };
  tasksByPriority: {
    low: number;
    medium: number;
    high: number;
  };
  weeklyFocusMinutes: { day: string; minutes: number }[];
  weeklyCompletedTasks: { day: string; count: number }[];
  recentActivities: ActivityLog[];
}
