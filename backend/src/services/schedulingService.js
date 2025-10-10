const moment = require('moment');
const database = require('../database/connection');

/**
 * Auto-scheduling service for placing tasks in available time slots
 */
class SchedulingService {
  constructor() {
    this.defaultConfig = {
      workingHours: { start: '09:00', end: '17:00' },
      workingDays: [1, 2, 3, 4, 5], // Monday to Friday
      timeSlotDuration: 30, // 30 minutes
      bufferTime: 15 // 15 minutes between tasks
    };
  }

  /**
   * Schedule a task automatically with smart intelligence
   * @param {Object} parsedTask - Parsed task data
   * @returns {Object} Scheduled task with start and end times
   */
  async scheduleTask(parsedTask) {
    try {
      const { timeExpression, duration, title, priority } = parsedTask;
      
      // If specific time is mentioned, try to schedule at that time
      if (timeExpression && timeExpression.parsedDate) {
        const scheduledTask = await this.scheduleAtSpecificTime(
          parsedTask, 
          timeExpression.parsedDate
        );
        if (scheduledTask) {
          return scheduledTask;
        }
        
        // If exact time failed, try to find nearby slots
        const nearbySlot = await this.findNearbySlot(
          timeExpression.parsedDate, 
          new Date(timeExpression.parsedDate.getTime() + duration * 60000), 
          parsedTask
        );
        if (nearbySlot) {
          return nearbySlot;
        }
      }
      
      // Smart scheduling based on task type and priority
      return await this.findOptimalSlot(parsedTask);
      
    } catch (error) {
      console.error('Error scheduling task:', error);
      throw new Error('Failed to schedule task');
    }
  }

  /**
   * Find optimal slot based on task characteristics
   */
  async findOptimalSlot(parsedTask) {
    const { title, priority, duration } = parsedTask;
    const titleLower = title.toLowerCase();
    
    // Smart time preferences based on task type
    let preferredTimeSlots = [];
    
    if (titleLower.includes('workout') || titleLower.includes('gym') || titleLower.includes('exercise')) {
      // Prefer morning or evening for workouts
      preferredTimeSlots = [
        { start: '06:00', end: '08:00' }, // Early morning
        { start: '18:00', end: '20:00' }  // Evening
      ];
    } else if (titleLower.includes('meeting') || titleLower.includes('call')) {
      // Prefer business hours for meetings
      preferredTimeSlots = [
        { start: '09:00', end: '12:00' }, // Morning
        { start: '14:00', end: '17:00' }  // Afternoon
      ];
    } else if (titleLower.includes('study') || titleLower.includes('work')) {
      // Prefer morning or afternoon for focused work
      preferredTimeSlots = [
        { start: '09:00', end: '12:00' }, // Morning
        { start: '14:00', end: '16:00' }  // Afternoon
      ];
    } else if (titleLower.includes('lunch') || titleLower.includes('dinner')) {
      // Prefer meal times
      preferredTimeSlots = [
        { start: '12:00', end: '13:00' }, // Lunch
        { start: '19:00', end: '20:00' }  // Dinner
      ];
    } else {
      // Default: prefer business hours
      preferredTimeSlots = [
        { start: '09:00', end: '17:00' }
      ];
    }
    
    // Try preferred time slots first
    for (const timeSlot of preferredTimeSlots) {
      const slot = await this.findSlotInTimeRange(timeSlot, parsedTask);
      if (slot) {
        return slot;
      }
    }
    
    // Fallback to general available slot
    return await this.findNextAvailableSlot(parsedTask);
  }

  /**
   * Find slot within a specific time range
   */
  async findSlotInTimeRange(timeRange, parsedTask) {
    const { duration } = parsedTask;
    const now = new Date();
    
    // Try for the next 7 days
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const targetDate = new Date(now);
      targetDate.setDate(now.getDate() + dayOffset);
      
      // Skip weekends for business tasks
      const titleLower = parsedTask.title.toLowerCase();
      if ((titleLower.includes('meeting') || titleLower.includes('work')) && 
          (targetDate.getDay() === 0 || targetDate.getDay() === 6)) {
        continue;
      }
      
      const [startHour, startMin] = timeRange.start.split(':').map(Number);
      const [endHour, endMin] = timeRange.end.split(':').map(Number);
      
      const dayStart = new Date(targetDate);
      dayStart.setHours(startHour, startMin, 0, 0);
      
      const dayEnd = new Date(targetDate);
      dayEnd.setHours(endHour, endMin, 0, 0);
      
      const availableSlot = await this.findAvailableSlotInTimeRange(dayStart, dayEnd, duration);
      if (availableSlot) {
        return {
          ...parsedTask,
          startTime: availableSlot.startTime,
          endTime: availableSlot.endTime,
          status: 'scheduled'
        };
      }
    }
    
    return null;
  }

  /**
   * Find available slot within a time range
   */
  async findAvailableSlotInTimeRange(rangeStart, rangeEnd, duration) {
    const existingEvents = await this.getEventsInRange(rangeStart, rangeEnd);
    
    let currentTime = new Date(rangeStart);
    const slotEnd = new Date(currentTime.getTime() + duration * 60000);
    
    while (slotEnd <= rangeEnd) {
      // Check if this slot conflicts with existing events
      const hasConflict = existingEvents.some(event => 
        this.timeRangesOverlap(currentTime, slotEnd, event.start_time, event.end_time)
      );
      
      if (!hasConflict) {
        return {
          startTime: currentTime,
          endTime: slotEnd
        };
      }
      
      // Move to next 15-minute slot
      currentTime = new Date(currentTime.getTime() + 15 * 60000);
      slotEnd.setTime(currentTime.getTime() + duration * 60000);
    }
    
    return null;
  }

  /**
   * Get events within a time range
   */
  async getEventsInRange(startTime, endTime) {
    const sql = `
      SELECT start_time, end_time FROM tasks 
      WHERE status = 'scheduled' 
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
      
      UNION ALL
      
      SELECT start_time, end_time FROM calendar_events 
      WHERE source = 'external'
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
      
      ORDER BY start_time
    `;
    
    return await database.query(sql, [
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString()
    ]);
  }

  /**
   * Try to schedule task at a specific time
   */
  async scheduleAtSpecificTime(parsedTask, requestedTime) {
    const { duration, title, priority } = parsedTask;
    const startTime = new Date(requestedTime);
    const endTime = new Date(startTime.getTime() + duration * 60000);
    
    // Check if the time slot is available
    const isAvailable = await this.isTimeSlotAvailable(startTime, endTime);
    
    if (isAvailable) {
      return {
        ...parsedTask,
        startTime,
        endTime,
        status: 'scheduled'
      };
    }
    
    // If not available, try to find a nearby slot
    return await this.findNearbySlot(startTime, endTime, parsedTask);
  }

  /**
   * Find the next available time slot
   */
  async findNextAvailableSlot(parsedTask) {
    const { duration, priority } = parsedTask;
    const now = new Date();
    
    // Start looking from now, or next working day if it's after hours
    let searchDate = new Date(now);
    
    // If it's after working hours, start from next working day
    if (!this.isWorkingTime(now)) {
      searchDate = this.getNextWorkingDay(now);
    }
    
    // Search up to 7 days ahead
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(searchDate);
      currentDate.setDate(searchDate.getDate() + dayOffset);
      
      // Skip non-working days
      if (!this.isWorkingDay(currentDate)) {
        continue;
      }
      
      const availableSlot = await this.findAvailableSlotInDay(currentDate, duration);
      if (availableSlot) {
        return {
          ...parsedTask,
          startTime: availableSlot.startTime,
          endTime: availableSlot.endTime,
          status: 'scheduled'
        };
      }
    }
    
    throw new Error('No available time slots found in the next 7 days');
  }

  /**
   * Find available slot in a specific day
   */
  async findAvailableSlotInDay(date, duration) {
    const dayStart = this.getDayStart(date);
    const dayEnd = this.getDayEnd(date);
    
    // Get existing events for this day
    const existingEvents = await this.getEventsForDay(date);
    
    // Generate time slots
    const slots = this.generateTimeSlots(dayStart, dayEnd);
    
    // Find first available slot that fits the duration
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const slotEnd = new Date(slot.getTime() + duration * 60000);
      
      // Check if this slot fits within working hours
      if (slotEnd > dayEnd) {
        break;
      }
      
      // Check if slot conflicts with existing events
      const hasConflict = existingEvents.some(event => 
        this.timeRangesOverlap(slot, slotEnd, event.start_time, event.end_time)
      );
      
      if (!hasConflict) {
        return {
          startTime: slot,
          endTime: slotEnd
        };
      }
    }
    
    return null;
  }

  /**
   * Find a nearby slot if the requested time is not available
   */
  async findNearbySlot(requestedStart, requestedEnd, parsedTask) {
    const { duration } = parsedTask;
    const searchRadius = 2; // hours to search before and after
    
    // Search before the requested time
    for (let offset = -60; offset >= -searchRadius * 60; offset -= 30) {
      const candidateStart = new Date(requestedStart.getTime() + offset * 60000);
      const candidateEnd = new Date(candidateStart.getTime() + duration * 60000);
      
      if (this.isWorkingTime(candidateStart) && 
          this.isWorkingTime(candidateEnd) &&
          await this.isTimeSlotAvailable(candidateStart, candidateEnd)) {
        return {
          ...parsedTask,
          startTime: candidateStart,
          endTime: candidateEnd,
          status: 'scheduled'
        };
      }
    }
    
    // Search after the requested time
    for (let offset = 60; offset <= searchRadius * 60; offset += 30) {
      const candidateStart = new Date(requestedStart.getTime() + offset * 60000);
      const candidateEnd = new Date(candidateStart.getTime() + duration * 60000);
      
      if (this.isWorkingTime(candidateStart) && 
          this.isWorkingTime(candidateEnd) &&
          await this.isTimeSlotAvailable(candidateStart, candidateEnd)) {
        return {
          ...parsedTask,
          startTime: candidateStart,
          endTime: candidateEnd,
          status: 'scheduled'
        };
      }
    }
    
    return null;
  }

  /**
   * Check if a time slot is available
   */
  async isTimeSlotAvailable(startTime, endTime) {
    const sql = `
      SELECT COUNT(*) as count 
      FROM tasks 
      WHERE status = 'scheduled' 
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
      
      UNION ALL
      
      SELECT COUNT(*) as count 
      FROM calendar_events 
      WHERE source = 'external'
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
    `;
    
    const results = await database.query(sql, [
      endTime.toISOString(), startTime.toISOString(), // tasks overlap check
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString(), // events overlap check
      endTime.toISOString(), startTime.toISOString()
    ]);
    
    const totalConflicts = results.reduce((sum, row) => sum + row.count, 0);
    return totalConflicts === 0;
  }

  /**
   * Get events for a specific day
   */
  async getEventsForDay(date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    const sql = `
      SELECT * FROM tasks 
      WHERE status = 'scheduled' 
      AND start_time >= ? AND start_time <= ?
      
      UNION ALL
      
      SELECT * FROM calendar_events 
      WHERE source = 'external'
      AND start_time >= ? AND start_time <= ?
      
      ORDER BY start_time
    `;
    
    return await database.query(sql, [
      dayStart.toISOString(),
      dayEnd.toISOString(),
      dayStart.toISOString(),
      dayEnd.toISOString()
    ]);
  }

  /**
   * Generate time slots for a day
   */
  generateTimeSlots(dayStart, dayEnd) {
    const slots = [];
    const slotDuration = this.defaultConfig.timeSlotDuration * 60000; // Convert to milliseconds
    const bufferTime = this.defaultConfig.bufferTime * 60000;
    
    let currentTime = new Date(dayStart);
    
    while (currentTime < dayEnd) {
      slots.push(new Date(currentTime));
      currentTime = new Date(currentTime.getTime() + slotDuration + bufferTime);
    }
    
    return slots;
  }

  /**
   * Check if it's working time
   */
  isWorkingTime(time) {
    const hour = time.getHours();
    const minute = time.getMinutes();
    const timeInMinutes = hour * 60 + minute;
    
    const [startHour, startMin] = this.defaultConfig.workingHours.start.split(':').map(Number);
    const [endHour, endMin] = this.defaultConfig.workingHours.end.split(':').map(Number);
    
    const startTimeInMinutes = startHour * 60 + startMin;
    const endTimeInMinutes = endHour * 60 + endMin;
    
    return timeInMinutes >= startTimeInMinutes && timeInMinutes <= endTimeInMinutes;
  }

  /**
   * Check if it's a working day
   */
  isWorkingDay(date) {
    const dayOfWeek = date.getDay();
    return this.defaultConfig.workingDays.includes(dayOfWeek);
  }

  /**
   * Get next working day
   */
  getNextWorkingDay(date) {
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    
    while (!this.isWorkingDay(nextDay)) {
      nextDay.setDate(nextDay.getDate() + 1);
    }
    
    return nextDay;
  }

  /**
   * Get start of working day
   */
  getDayStart(date) {
    const [hour, minute] = this.defaultConfig.workingHours.start.split(':').map(Number);
    const dayStart = new Date(date);
    dayStart.setHours(hour, minute, 0, 0);
    return dayStart;
  }

  /**
   * Get end of working day
   */
  getDayEnd(date) {
    const [hour, minute] = this.defaultConfig.workingHours.end.split(':').map(Number);
    const dayEnd = new Date(date);
    dayEnd.setHours(hour, minute, 0, 0);
    return dayEnd;
  }

  /**
   * Check if two time ranges overlap
   */
  timeRangesOverlap(start1, end1, start2, end2) {
    return start1 < end2 && start2 < end1;
  }

  /**
   * Check for conflicts with existing tasks
   */
  async checkConflicts(startTime, endTime) {
    const sql = `
      SELECT id, title, start_time, end_time, priority
      FROM tasks 
      WHERE status = 'scheduled' 
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
      
      UNION ALL
      
      SELECT id, title, start_time, end_time, 'external' as priority
      FROM calendar_events 
      WHERE source = 'external'
      AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?))
    `;
    
    const conflicts = await database.query(sql, [
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString(),
      endTime.toISOString(), startTime.toISOString()
    ]);
    
    return conflicts;
  }

  /**
   * Reschedule a task if there's a conflict
   */
  async rescheduleTask(taskId, newTime) {
    // Implementation for auto-rescheduling would go here
    // This is a stretch goal feature
    throw new Error('Auto-rescheduling not implemented yet');
  }
}

module.exports = new SchedulingService();

