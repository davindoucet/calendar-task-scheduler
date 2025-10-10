-- Database schema for calendar task scheduler

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    status TEXT CHECK(status IN ('scheduled', 'completed', 'cancelled', 'pending')) DEFAULT 'scheduled',
    original_input TEXT NOT NULL,
    
    -- New productivity fields
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern TEXT, -- JSON: {type: 'daily'|'weekly'|'monthly', interval: 1, days: [1,3,5], endDate: '2024-12-31'}
    parent_task_id TEXT, -- For subtasks
    is_subtask BOOLEAN DEFAULT FALSE,
    is_time_block BOOLEAN DEFAULT FALSE, -- Focus time/time blocking
    energy_level TEXT CHECK(energy_level IN ('high', 'medium', 'low')) DEFAULT 'medium',
    category TEXT, -- work, personal, health, learning, etc.
    tags TEXT, -- JSON array: ["@office", "@computer", "#urgent"]
    template_id TEXT, -- Reference to task template
    estimated_duration INTEGER, -- Original estimate vs actual duration
    actual_duration INTEGER, -- Tracked time spent
    reminder_time INTEGER, -- Minutes before task to remind
    location TEXT, -- @home, @office, @gym
    context TEXT, -- @computer, @phone, @person
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    
    FOREIGN KEY (parent_task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Calendar events table (for synced events from external calendars)
CREATE TABLE IF NOT EXISTS calendar_events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    all_day BOOLEAN DEFAULT FALSE,
    source TEXT CHECK(source IN ('task', 'external')) DEFAULT 'external',
    task_id TEXT,
    external_id TEXT,
    raw_data TEXT, -- Store raw calendar data
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- Calendar sync settings
CREATE TABLE IF NOT EXISTS sync_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    calendar_name TEXT NOT NULL,
    calendar_url TEXT,
    username TEXT,
    password TEXT,
    enabled BOOLEAN DEFAULT TRUE,
    last_sync DATETIME,
    sync_frequency INTEGER DEFAULT 15, -- minutes
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_start_time ON tasks(start_time);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start_time ON calendar_events(start_time);
CREATE INDEX IF NOT EXISTS idx_calendar_events_source ON calendar_events(source);

-- Task templates table
CREATE TABLE IF NOT EXISTS task_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    duration INTEGER NOT NULL,
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
    category TEXT,
    tags TEXT,
    energy_level TEXT CHECK(energy_level IN ('high', 'medium', 'low')) DEFAULT 'medium',
    is_time_block BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Habits tracking table
CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    frequency TEXT NOT NULL, -- daily, weekly, monthly
    target_days TEXT, -- JSON array of days [1,3,5] for weekly
    duration INTEGER, -- minutes
    category TEXT,
    streak_count INTEGER DEFAULT 0,
    best_streak INTEGER DEFAULT 0,
    total_completions INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_completed_at DATETIME
);

-- Habit completions log
CREATE TABLE IF NOT EXISTS habit_completions (
    id TEXT PRIMARY KEY,
    habit_id TEXT NOT NULL,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

-- Time tracking entries
CREATE TABLE IF NOT EXISTS time_entries (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration INTEGER, -- minutes
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Analytics/stats table
CREATE TABLE IF NOT EXISTS productivity_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL UNIQUE,
    total_tasks INTEGER DEFAULT 0,
    completed_tasks INTEGER DEFAULT 0,
    total_time_minutes INTEGER DEFAULT 0,
    productive_time_minutes INTEGER DEFAULT 0,
    focus_sessions INTEGER DEFAULT 0,
    tasks_by_category TEXT, -- JSON
    tasks_by_priority TEXT, -- JSON
    completion_rate REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
    id INTEGER PRIMARY KEY CHECK (id = 1), -- Single row
    theme TEXT DEFAULT 'light', -- light, dark, auto
    work_hours_start TEXT DEFAULT '09:00',
    work_hours_end TEXT DEFAULT '17:00',
    work_days TEXT DEFAULT '[1,2,3,4,5]', -- JSON array
    default_task_duration INTEGER DEFAULT 60,
    default_reminder_time INTEGER DEFAULT 15,
    energy_tracking_enabled BOOLEAN DEFAULT TRUE,
    focus_mode_duration INTEGER DEFAULT 25, -- Pomodoro default
    break_duration INTEGER DEFAULT 5,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default preferences
INSERT OR IGNORE INTO user_preferences (id) VALUES (1);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
CREATE INDEX IF NOT EXISTS idx_tasks_energy_level ON tasks(energy_level);
CREATE INDEX IF NOT EXISTS idx_tasks_parent_task ON tasks(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_tasks_recurring ON tasks(is_recurring);
CREATE INDEX IF NOT EXISTS idx_habits_frequency ON habits(frequency);
CREATE INDEX IF NOT EXISTS idx_time_entries_task ON time_entries(task_id);
CREATE INDEX IF NOT EXISTS idx_productivity_stats_date ON productivity_stats(date);

-- Triggers to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_tasks_updated_at 
    AFTER UPDATE ON tasks
BEGIN
    UPDATE tasks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_calendar_events_updated_at 
    AFTER UPDATE ON calendar_events
BEGIN
    UPDATE calendar_events SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Trigger to update completed_at when status changes to completed
CREATE TRIGGER IF NOT EXISTS update_tasks_completed_at
    AFTER UPDATE OF status ON tasks
    WHEN NEW.status = 'completed' AND OLD.status != 'completed'
BEGIN
    UPDATE tasks SET completed_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

