// Shared utility functions

import { Task, TimeSlot, CalendarEvent } from './types';

/**
 * Generate a unique ID for tasks and events
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Format date for display
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Format time for display
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format date and time together
 */
export function formatDateTime(date: Date): string {
  return `${formatDate(date)} at ${formatTime(date)}`;
}

/**
 * Check if two time ranges overlap
 */
export function timeRangesOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1;
}

/**
 * Find available time slots in a given day
 */
export function findAvailableTimeSlots(
  date: Date,
  existingEvents: CalendarEvent[],
  slotDuration: number = 30, // minutes
  workingHours: { start: string; end: string } = { start: '09:00', end: '17:00' },
  bufferTime: number = 15 // minutes
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  
  // Parse working hours
  const [startHour, startMin] = workingHours.start.split(':').map(Number);
  const [endHour, endMin] = workingHours.end.split(':').map(Number);
  
  const dayStart = new Date(date);
  dayStart.setHours(startHour, startMin, 0, 0);
  
  const dayEnd = new Date(date);
  dayEnd.setHours(endHour, endMin, 0, 0);
  
  // Generate time slots
  let currentTime = new Date(dayStart);
  
  while (currentTime < dayEnd) {
    const slotStart = new Date(currentTime);
    const slotEnd = new Date(currentTime.getTime() + slotDuration * 60000);
    
    // Check if slot conflicts with existing events
    const hasConflict = existingEvents.some(event => 
      timeRangesOverlap(slotStart, slotEnd, event.start, event.end)
    );
    
    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
      isAvailable: !hasConflict,
      taskId: hasConflict ? existingEvents.find(e => 
        timeRangesOverlap(slotStart, slotEnd, e.start, e.end)
      )?.taskId : undefined
    });
    
    currentTime = new Date(slotEnd.getTime() + bufferTime * 60000);
  }
  
  return slots;
}

/**
 * Convert Task to CalendarEvent
 */
export function taskToCalendarEvent(task: Task): CalendarEvent {
  return {
    id: task.id,
    title: task.title,
    start: task.startTime,
    end: task.endTime,
    allDay: false,
    source: 'task',
    taskId: task.id
  };
}

/**
 * Parse duration from natural language (e.g., "1 hour", "30 minutes", "2h 30m")
 */
export function parseDuration(text: string): number {
  const hourMatch = text.match(/(\d+)\s*h(?:our)?s?/i);
  const minuteMatch = text.match(/(\d+)\s*m(?:inute)?s?/i);
  
  let totalMinutes = 0;
  
  if (hourMatch) {
    totalMinutes += parseInt(hourMatch[1]) * 60;
  }
  
  if (minuteMatch) {
    totalMinutes += parseInt(minuteMatch[1]);
  }
  
  // Default to 30 minutes if no duration found
  return totalMinutes || 30;
}

/**
 * Clean and normalize text input
 */
export function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Extract keywords from task input
 */
export function extractKeywords(text: string): string[] {
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.includes(word));
  
  return [...new Set(words)]; // Remove duplicates
}

