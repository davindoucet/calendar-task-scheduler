// Shared types for the calendar task scheduler app

export interface Task {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  duration: number; // in minutes
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  originalInput: string; // The natural language input
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum TaskStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  PENDING = 'pending'
}

export interface ParsedTask {
  title: string;
  description?: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  priority?: TaskPriority;
  keywords: string[];
  originalInput: string;
}

export interface TimeSlot {
  startTime: Date;
  endTime: Date;
  isAvailable: boolean;
  taskId?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  source: 'task' | 'external'; // task = from our app, external = from Apple Calendar
  taskId?: string; // if source is 'task'
  externalId?: string; // if source is 'external'
}

export interface CalendarConfig {
  workingHours: {
    start: string; // "09:00"
    end: string; // "17:00"
  };
  workingDays: number[]; // [1,2,3,4,5] for Monday-Friday
  timeSlotDuration: number; // in minutes, default 30
  bufferTime: number; // in minutes between tasks, default 15
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Natural language processing types
export interface TimeExpression {
  type: 'absolute' | 'relative' | 'recurring';
  value: string;
  parsedDate?: Date;
  confidence: number; // 0-1
}

export interface DurationExpression {
  value: number; // in minutes
  confidence: number;
  originalText: string;
}

export interface ParsedTaskInput {
  title: string;
  timeExpression?: TimeExpression;
  durationExpression?: DurationExpression;
  priority?: TaskPriority;
  keywords: string[];
  confidence: number;
}

