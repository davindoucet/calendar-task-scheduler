const express = require('express');
const router = express.Router();
const database = require('../database/connection');

/**
 * Get all calendar events (tasks + external events)
 * GET /api/calendar/events
 */
router.get('/events', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // First, get tasks
    let tasksSql = `
      SELECT 
        id, title, COALESCE(description, '') as description, start_time, end_time, 
        duration, priority, status, 'task' as source, id as task_id, NULL as external_id,
        'task' as event_type
      FROM tasks 
      WHERE status = 'scheduled'
    `;
    
    const params = [];
    
    if (start_date) {
      tasksSql += ' AND start_time >= ?';
      params.push(new Date(start_date).toISOString());
    }
    
    if (end_date) {
      tasksSql += ' AND start_time <= ?';
      params.push(new Date(end_date).toISOString());
    }
    
    const tasks = await database.query(tasksSql, params);
    
    // Then get external calendar events (empty for now)
    const externalEvents = [];
    
    // Combine results and sort by start time
    const events = [...tasks, ...externalEvents].sort((a, b) => 
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );
    
    // Format events for FullCalendar
    const formattedEvents = events.map(event => ({
      id: event.id,
      title: event.title,
      start: event.start_time,
      end: event.end_time,
      allDay: false,
      extendedProps: {
        source: event.source,
        taskId: event.task_id,
        externalId: event.external_id,
        eventType: event.event_type,
        duration: event.duration,
        priority: event.priority,
        status: event.status,
        description: event.description
      }
    }));
    
    res.json({
      success: true,
      data: formattedEvents
    });

  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch calendar events'
    });
  }
});

/**
 * Sync with external calendar (placeholder for CalDAV integration)
 * POST /api/calendar/sync
 */
router.post('/sync', async (req, res) => {
  try {
    const { calendar_url, username, password } = req.body;
    
    // This is a placeholder for CalDAV integration
    // In a real implementation, you would:
    // 1. Connect to the CalDAV server
    // 2. Fetch events from the external calendar
    // 3. Parse the events and store them in calendar_events table
    // 4. Handle conflicts and updates
    
    // For now, return a mock response
    res.json({
      success: true,
      message: 'Calendar sync initiated',
      data: {
        syncedEvents: 0,
        conflicts: 0,
        lastSync: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error syncing calendar:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sync calendar'
    });
  }
});

/**
 * Get calendar sync settings
 * GET /api/calendar/settings
 */
router.get('/settings', async (req, res) => {
  try {
    const sql = 'SELECT * FROM sync_settings WHERE enabled = 1';
    const settings = await database.query(sql);
    
    res.json({
      success: true,
      data: settings
    });

  } catch (error) {
    console.error('Error fetching sync settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sync settings'
    });
  }
});

/**
 * Update calendar sync settings
 * PUT /api/calendar/settings/:id
 */
router.put('/settings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Build update query dynamically
    const allowedFields = ['calendar_name', 'calendar_url', 'username', 'password', 'enabled', 'sync_frequency'];
    const updateFields = [];
    const updateValues = [];
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update'
      });
    }
    
    updateFields.push('updated_at = ?');
    updateValues.push(new Date().toISOString());
    updateValues.push(id);
    
    const sql = `UPDATE sync_settings SET ${updateFields.join(', ')} WHERE id = ?`;
    await database.run(sql, updateValues);
    
    res.json({
      success: true,
      message: 'Sync settings updated successfully'
    });

  } catch (error) {
    console.error('Error updating sync settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update sync settings'
    });
  }
});

/**
 * Create new calendar sync setting
 * POST /api/calendar/settings
 */
router.post('/settings', async (req, res) => {
  try {
    const { calendar_name, calendar_url, username, password, sync_frequency = 15 } = req.body;
    
    if (!calendar_name || !calendar_url) {
      return res.status(400).json({
        success: false,
        error: 'Calendar name and URL are required'
      });
    }
    
    const sql = `
      INSERT INTO sync_settings (
        calendar_name, calendar_url, username, password, 
        sync_frequency, enabled, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `;
    
    const now = new Date().toISOString();
    await database.run(sql, [
      calendar_name,
      calendar_url,
      username,
      password,
      sync_frequency,
      now,
      now
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Sync setting created successfully'
    });

  } catch (error) {
    console.error('Error creating sync setting:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create sync setting'
    });
  }
});

/**
 * Get available time slots for a date range
 * GET /api/calendar/availability
 */
router.get('/availability', async (req, res) => {
  try {
    const { start_date, end_date, duration = 30 } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'Start date and end date are required'
      });
    }
    
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format'
      });
    }
    
    // Get all events in the date range
    const sql = `
      SELECT start_time, end_time FROM tasks 
      WHERE status = 'scheduled' 
      AND start_time >= ? AND start_time <= ?
      
      UNION ALL
      
      SELECT start_time, end_time FROM calendar_events 
      WHERE source = 'external'
      AND start_time >= ? AND start_time <= ?
      
      ORDER BY start_time
    `;
    
    const events = await database.query(sql, [
      startDate.toISOString(),
      endDate.toISOString(),
      startDate.toISOString(),
      endDate.toISOString()
    ]);
    
    // Generate available time slots
    const availableSlots = [];
    const slotDuration = parseInt(duration) * 60000; // Convert to milliseconds
    
    let currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      // Skip weekends for now (can be made configurable)
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        const dayStart = new Date(currentDate);
        dayStart.setHours(9, 0, 0, 0); // 9 AM
        
        const dayEnd = new Date(currentDate);
        dayEnd.setHours(17, 0, 0, 0); // 5 PM
        
        let currentTime = new Date(dayStart);
        
        while (currentTime < dayEnd) {
          const slotEnd = new Date(currentTime.getTime() + slotDuration);
          
          // Check if this slot conflicts with any events
          const hasConflict = events.some(event => {
            const eventStart = new Date(event.start_time);
            const eventEnd = new Date(event.end_time);
            return (currentTime < eventEnd && slotEnd > eventStart);
          });
          
          if (!hasConflict && slotEnd <= dayEnd) {
            availableSlots.push({
              start: currentTime.toISOString(),
              end: slotEnd.toISOString(),
              date: currentDate.toISOString().split('T')[0]
            });
          }
          
          currentTime = new Date(currentTime.getTime() + slotDuration + 15 * 60000); // 15 min buffer
        }
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    res.json({
      success: true,
      data: availableSlots
    });

  } catch (error) {
    console.error('Error fetching availability:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch availability'
    });
  }
});

module.exports = router;

