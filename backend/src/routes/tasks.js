const express = require('express');
const router = express.Router();
const database = require('../database/connection');
const nlpService = require('../services/nlpService');
const schedulingService = require('../services/schedulingService');

/**
 * Create a new task from natural language input
 * POST /api/tasks
 */
router.post('/', async (req, res) => {
  try {
    const { input } = req.body;
    
    if (!input || typeof input !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Natural language input is required'
      });
    }

    // Parse the natural language input
    const parsedTask = nlpService.parseTaskInput(input);
    
    // Schedule the task automatically
    const scheduledTask = await schedulingService.scheduleTask(parsedTask);
    
    // Check for conflicts
    const conflicts = await schedulingService.checkConflicts(
      scheduledTask.startTime,
      scheduledTask.endTime
    );
    
    // Generate task ID
    const taskId = nlpService.generateTaskId();
    
    // Create task object
    const task = {
      id: taskId,
      title: scheduledTask.title,
      description: scheduledTask.description || null,
      start_time: scheduledTask.startTime.toISOString(),
      end_time: scheduledTask.endTime.toISOString(),
      duration: scheduledTask.duration,
      priority: scheduledTask.priority,
      status: scheduledTask.status,
      original_input: scheduledTask.originalInput,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Save to database
    const sql = `
      INSERT INTO tasks (
        id, title, description, start_time, end_time, duration, 
        priority, status, original_input, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    await database.run(sql, [
      task.id,
      task.title,
      task.description,
      task.start_time,
      task.end_time,
      task.duration,
      task.priority,
      task.status,
      task.original_input,
      task.created_at,
      task.updated_at
    ]);

    res.status(201).json({
      success: true,
      data: task,
      message: 'Task created and scheduled successfully',
      conflicts: conflicts.length > 0 ? conflicts : undefined,
      warning: conflicts.length > 0 ? `Warning: This task overlaps with ${conflicts.length} other task(s)` : undefined
    });

  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create task'
    });
  }
});

/**
 * Get all tasks
 * GET /api/tasks
 */
router.get('/', async (req, res) => {
  try {
    const { status, priority, start_date, end_date } = req.query;
    
    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    
    if (priority) {
      sql += ' AND priority = ?';
      params.push(priority);
    }
    
    if (start_date) {
      sql += ' AND start_time >= ?';
      params.push(new Date(start_date).toISOString());
    }
    
    if (end_date) {
      sql += ' AND start_time <= ?';
      params.push(new Date(end_date).toISOString());
    }
    
    sql += ' ORDER BY start_time ASC';
    
    const tasks = await database.query(sql, params);
    
    // Convert dates back to Date objects
    const formattedTasks = tasks.map(task => ({
      ...task,
      startTime: new Date(task.start_time),
      endTime: new Date(task.end_time),
      createdAt: new Date(task.created_at),
      updatedAt: new Date(task.updated_at)
    }));
    
    res.json({
      success: true,
      data: formattedTasks
    });

  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch tasks'
    });
  }
});

/**
 * Get a specific task by ID
 * GET /api/tasks/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'SELECT * FROM tasks WHERE id = ?';
    const task = await database.get(sql, [id]);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    // Convert dates back to Date objects
    const formattedTask = {
      ...task,
      startTime: new Date(task.start_time),
      endTime: new Date(task.end_time),
      createdAt: new Date(task.created_at),
      updatedAt: new Date(task.updated_at)
    };
    
    res.json({
      success: true,
      data: formattedTask
    });

  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch task'
    });
  }
});

/**
 * Update a task
 * PUT /api/tasks/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Check if task exists
    const existingTask = await database.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    // Build update query dynamically
    const allowedFields = ['title', 'description', 'start_time', 'end_time', 'duration', 'priority', 'status'];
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
    
    const sql = `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?`;
    await database.run(sql, updateValues);
    
    // Fetch updated task
    const updatedTask = await database.get('SELECT * FROM tasks WHERE id = ?', [id]);
    
    // Convert dates back to Date objects
    const formattedTask = {
      ...updatedTask,
      startTime: new Date(updatedTask.start_time),
      endTime: new Date(updatedTask.end_time),
      createdAt: new Date(updatedTask.created_at),
      updatedAt: new Date(updatedTask.updated_at)
    };
    
    res.json({
      success: true,
      data: formattedTask,
      message: 'Task updated successfully'
    });

  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update task'
    });
  }
});

/**
 * Delete a task
 * DELETE /api/tasks/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if task exists
    const existingTask = await database.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    const sql = 'DELETE FROM tasks WHERE id = ?';
    await database.run(sql, [id]);
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete task'
    });
  }
});

/**
 * Get available time slots for a specific date
 * GET /api/tasks/availability/:date
 */
router.get('/availability/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const { duration = 30 } = req.query;
    
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format'
      });
    }
    
    const availableSlot = await schedulingService.findAvailableSlotInDay(
      targetDate, 
      parseInt(duration)
    );
    
    res.json({
      success: true,
      data: availableSlot,
      message: availableSlot ? 'Available slot found' : 'No available slots'
    });

  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check availability'
    });
  }
});

module.exports = router;

