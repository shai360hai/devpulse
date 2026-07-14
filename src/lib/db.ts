import fs from 'fs';
import path from 'path';
import { Task, Snippet, FocusSession, ActivityLog, DashboardStats, TaskStatus, TaskPriority, ActivityType } from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

interface DatabaseSchema {
  tasks: Task[];
  snippets: Snippet[];
  focusSessions: FocusSession[];
  activities: ActivityLog[];
}

// Helper to get formatted day names for the past 7 days
function getPastDays(count: number): { name: string; dateStr: string }[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push({
      name: days[d.getDay()],
      dateStr: d.toISOString().split('T')[0]
    });
  }
  return result;
}

function getInitialData(): DatabaseSchema {
  const pastDays = getPastDays(7);
  
  // Seed tasks
  const tasks: Task[] = [
    {
      id: 1,
      title: 'Design Dashboard UI Layout',
      description: 'Create a responsive, glassmorphic layout for the main workspace. Integrate HSL color variables for dark mode and color themes.',
      status: 'done',
      priority: 'high',
      estimatedTime: 4,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      title: 'Setup Core JSON Database Client',
      description: 'Build an asynchronous JSON file-based database manager (db.ts) with transactional locking and seed mock data.',
      status: 'done',
      priority: 'high',
      estimatedTime: 2,
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      title: 'Integrate Pomodoro Focus Timer with Task Selector',
      description: 'Implement a circular progress countdown SVG timer that logs sessions and links completed intervals to specific Kanban tasks.',
      status: 'in_progress',
      priority: 'medium',
      estimatedTime: 6,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 4,
      title: 'Build Interactive SVG Charts Component',
      description: 'Draw responsive line graphs and donut charts purely with React SVG elements. Add hover state highlights and numeric readouts.',
      status: 'review',
      priority: 'medium',
      estimatedTime: 5,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 5,
      title: 'Write API Endpoints and Error Boundary Middlewares',
      description: 'Develop backend REST endpoints in App Router style. Cover route types and input validations.',
      status: 'backlog',
      priority: 'low',
      estimatedTime: 3,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Seed snippets
  const snippets: Snippet[] = [
    {
      id: 1,
      title: 'React Custom Debounce Hook',
      description: 'A TypeScript React hook to delay executing a state modification callback until a timeout threshold is exceeded.',
      code: `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}`,
      language: 'typescript',
      tags: ['react', 'hooks', 'performance'],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      title: 'CSS Glassmorphism Card Style',
      description: 'Standard frosted glass styling recipe using CSS backdrop filters, border-radii, and linear border gradients.',
      code: `.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.glass-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.15);
  transform: translateY(-4px);
}`,
      language: 'css',
      tags: ['css', 'glassmorphism', 'design'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Seed focus sessions (spread over the past week for graph analytics)
  const focusSessions: FocusSession[] = [
    { id: 1, taskId: 1, taskTitle: 'Design Dashboard UI Layout', duration: 1500, completedAt: `${pastDays[0].dateStr}T10:30:00.000Z` },
    { id: 2, taskId: 1, taskTitle: 'Design Dashboard UI Layout', duration: 1500, completedAt: `${pastDays[0].dateStr}T11:15:00.000Z` },
    { id: 3, taskId: 2, taskTitle: 'Setup Core JSON Database Client', duration: 1500, completedAt: `${pastDays[1].dateStr}T14:00:00.000Z` },
    { id: 4, taskId: 2, taskTitle: 'Setup Core JSON Database Client', duration: 1500, completedAt: `${pastDays[2].dateStr}T09:45:00.000Z` },
    { id: 5, taskId: null, taskTitle: null, duration: 1500, completedAt: `${pastDays[2].dateStr}T16:20:00.000Z` },
    { id: 6, taskId: 3, taskTitle: 'Integrate Pomodoro Focus Timer with Task Selector', duration: 1500, completedAt: `${pastDays[3].dateStr}T11:00:00.000Z` },
    { id: 7, taskId: 3, taskTitle: 'Integrate Pomodoro Focus Timer with Task Selector', duration: 1500, completedAt: `${pastDays[4].dateStr}T13:30:00.000Z` },
    { id: 8, taskId: 4, taskTitle: 'Build Interactive SVG Charts Component', duration: 1500, completedAt: `${pastDays[4].dateStr}T15:10:00.000Z` },
    { id: 9, taskId: 4, taskTitle: 'Build Interactive SVG Charts Component', duration: 1500, completedAt: `${pastDays[5].dateStr}T10:00:00.000Z` },
    { id: 10, taskId: 4, taskTitle: 'Build Interactive SVG Charts Component', duration: 1500, completedAt: `${pastDays[5].dateStr}T10:45:00.000Z` },
    { id: 11, taskId: 3, taskTitle: 'Integrate Pomodoro Focus Timer with Task Selector', duration: 1500, completedAt: `${pastDays[6].dateStr}T09:15:00.000Z` },
    { id: 12, taskId: 3, taskTitle: 'Integrate Pomodoro Focus Timer with Task Selector', duration: 1500, completedAt: `${pastDays[6].dateStr}T15:45:00.000Z` }
  ];

  // Seed activity log
  const activities: ActivityLog[] = [
    { id: 1, type: 'task', description: 'Created task "Design Dashboard UI Layout"', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 2, type: 'task', description: 'Marked task "Design Dashboard UI Layout" as completed', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 3, type: 'snippet', description: 'Saved snippet "React Custom Debounce Hook"', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 4, type: 'focus', description: 'Completed a 25m focus session on "Setup Core JSON Database Client"', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 5, type: 'snippet', description: 'Saved snippet "CSS Glassmorphism Card Style"', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 6, type: 'focus', description: 'Completed a 25m focus session on "Build Interactive SVG Charts Component"', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
  ];

  return { tasks, snippets, focusSessions, activities };
}

class Database {
  private cache: DatabaseSchema | null = null;

  constructor() {
    this.ensureInitialized();
  }

  private ensureInitialized() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      this.cache = initial;
    }
  }

  private read(): DatabaseSchema {
    this.ensureInitialized();
    if (this.cache) return this.cache;

    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      this.cache = JSON.parse(raw);
      return this.cache!;
    } catch (e) {
      console.error('Error reading DB, resetting to defaults', e);
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      this.cache = initial;
      return initial;
    }
  }

  private write(data: DatabaseSchema) {
    this.ensureInitialized();
    this.cache = data;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  // --- Tasks API ---
  public getTasks(): Task[] {
    return this.read().tasks;
  }

  public getTask(id: number): Task | undefined {
    return this.read().tasks.find(t => t.id === id);
  }

  public createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const db = this.read();
    const id = db.tasks.length > 0 ? Math.max(...db.tasks.map(t => t.id)) + 1 : 1;
    const now = new Date().toISOString();
    
    const newTask: Task = {
      ...taskData,
      id,
      createdAt: now,
      updatedAt: now
    };

    db.tasks.push(newTask);
    this.write(db);
    this.logActivity('task', `Created task "${newTask.title}"`);
    return newTask;
  }

  public updateTask(id: number, taskData: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>): Task {
    const db = this.read();
    const index = db.tasks.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error(`Task with id ${id} not found`);
    }

    const oldTask = db.tasks[index];
    const wasCompleted = oldTask.status !== 'done';
    
    const updatedTask: Task = {
      ...oldTask,
      ...taskData,
      updatedAt: new Date().toISOString()
    };

    db.tasks[index] = updatedTask;
    this.write(db);

    // Dynamic logging for status updates or name updates
    if (taskData.status && taskData.status !== oldTask.status) {
      if (taskData.status === 'done') {
        this.logActivity('task', `Completed task "${updatedTask.title}"`);
      } else {
        this.logActivity('task', `Moved task "${updatedTask.title}" to ${taskData.status.replace('_', ' ')}`);
      }
    } else if (taskData.title && taskData.title !== oldTask.title) {
      this.logActivity('task', `Updated task name to "${taskData.title}"`);
    }

    return updatedTask;
  }

  public deleteTask(id: number): boolean {
    const db = this.read();
    const index = db.tasks.findIndex(t => t.id === id);
    if (index === -1) return false;

    const taskTitle = db.tasks[index].title;
    db.tasks.splice(index, 1);
    this.write(db);
    this.logActivity('task', `Deleted task "${taskTitle}"`);
    return true;
  }

  // --- Snippets API ---
  public getSnippets(): Snippet[] {
    return this.read().snippets;
  }

  public createSnippet(snippetData: Omit<Snippet, 'id' | 'createdAt'>): Snippet {
    const db = this.read();
    const id = db.snippets.length > 0 ? Math.max(...db.snippets.map(s => s.id)) + 1 : 1;
    
    const newSnippet: Snippet = {
      ...snippetData,
      id,
      createdAt: new Date().toISOString()
    };

    db.snippets.push(newSnippet);
    this.write(db);
    this.logActivity('snippet', `Saved snippet "${newSnippet.title}"`);
    return newSnippet;
  }

  public deleteSnippet(id: number): boolean {
    const db = this.read();
    const index = db.snippets.findIndex(s => s.id === id);
    if (index === -1) return false;

    const snippetTitle = db.snippets[index].title;
    db.snippets.splice(index, 1);
    this.write(db);
    this.logActivity('snippet', `Deleted snippet "${snippetTitle}"`);
    return true;
  }

  // --- Focus Sessions API ---
  public getFocusSessions(): FocusSession[] {
    return this.read().focusSessions;
  }

  public createFocusSession(taskId: number | null, duration: number): FocusSession {
    const db = this.read();
    const id = db.focusSessions.length > 0 ? Math.max(...db.focusSessions.map(f => f.id)) + 1 : 1;
    
    let taskTitle: string | null = null;
    if (taskId) {
      const task = db.tasks.find(t => t.id === taskId);
      if (task) taskTitle = task.title;
    }

    const newSession: FocusSession = {
      id,
      taskId,
      taskTitle,
      duration,
      completedAt: new Date().toISOString()
    };

    db.focusSessions.push(newSession);
    this.write(db);
    
    const minutes = Math.round(duration / 60);
    if (taskTitle) {
      this.logActivity('focus', `Completed a ${minutes}m focus session on "${taskTitle}"`);
    } else {
      this.logActivity('focus', `Completed a ${minutes}m general focus session`);
    }

    return newSession;
  }

  // --- Activity Log API ---
  public getActivities(): ActivityLog[] {
    return this.read().activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public logActivity(type: ActivityType, description: string): ActivityLog {
    const db = this.read();
    const id = db.activities.length > 0 ? Math.max(...db.activities.map(a => a.id)) + 1 : 1;
    
    const log: ActivityLog = {
      id,
      type,
      description,
      createdAt: new Date().toISOString()
    };

    db.activities.push(log);
    
    // Limit to 50 logs to prevent unbounded file growth
    if (db.activities.length > 50) {
      db.activities.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      db.activities.shift();
    }
    
    this.write(db);
    return log;
  }

  // --- Aggregated Analytics Engine ---
  public getStats(): DashboardStats {
    const db = this.read();
    
    // Core totals
    const completedTasks = db.tasks.filter(t => t.status === 'done').length;
    const totalTasks = db.tasks.length;
    const totalFocusTime = db.focusSessions.reduce((acc, s) => acc + s.duration, 0);
    const totalSnippets = db.snippets.length;

    // Calculate daily streak
    let codingStreak = 0;
    const focusDates = new Set(
      db.focusSessions.map(s => s.completedAt.split('T')[0])
    );
    const taskDates = new Set(
      db.tasks.map(t => t.createdAt.split('T')[0])
    );
    // Combine all work days
    const activeDates = new Set([...focusDates, ...taskDates]);
    
    const todayStr = new Date().toISOString().split('T')[0];
    let checkDate = new Date();
    
    // Count consecutive days backward starting today or yesterday
    let isStreakActive = true;
    let daysBack = 0;
    while (isStreakActive) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (activeDates.has(dateStr)) {
        codingStreak++;
        daysBack++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (daysBack === 0) {
        // If they haven't worked today, check if they worked yesterday to keep streak active
        checkDate.setDate(checkDate.getDate() - 1);
        daysBack++;
      } else {
        isStreakActive = false;
      }
      // Safety limit
      if (daysBack > 100) break;
    }

    // Task distribution by Status
    const tasksByStatus = {
      backlog: db.tasks.filter(t => t.status === 'backlog').length,
      in_progress: db.tasks.filter(t => t.status === 'in_progress').length,
      review: db.tasks.filter(t => t.status === 'review').length,
      done: db.tasks.filter(t => t.status === 'done').length,
    };

    // Task distribution by Priority
    const tasksByPriority = {
      low: db.tasks.filter(t => t.priority === 'low').length,
      medium: db.tasks.filter(t => t.priority === 'medium').length,
      high: db.tasks.filter(t => t.priority === 'high').length,
    };

    // Weekly focus time (last 7 days)
    const past7Days = getPastDays(7);
    const weeklyFocusMinutes = past7Days.map(day => {
      const dailySessions = db.focusSessions.filter(
        s => s.completedAt.startsWith(day.dateStr)
      );
      const totalSec = dailySessions.reduce((sum, s) => sum + s.duration, 0);
      return {
        day: day.name,
        minutes: Math.round(totalSec / 60)
      };
    });

    // Weekly completed tasks count
    const weeklyCompletedTasks = past7Days.map(day => {
      const completedOnDay = db.tasks.filter(
        t => t.status === 'done' && t.updatedAt.startsWith(day.dateStr)
      ).length;
      return {
        day: day.name,
        count: completedOnDay
      };
    });

    const recentActivities = this.getActivities().slice(0, 8);

    return {
      completedTasks,
      totalTasks,
      totalFocusTime,
      totalSnippets,
      codingStreak,
      tasksByStatus,
      tasksByPriority,
      weeklyFocusMinutes,
      weeklyCompletedTasks,
      recentActivities
    };
  }
}

// Single instance shared across imports
export const db = new Database();
