import axios from 'axios';

// API base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login or show error
      localStorage.removeItem('auth_token');
    }
    
    return Promise.reject(error);
  }
);

// Types
export interface Task {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  duration: number;
  priority: 'low' | 'medium' | 'high';
  status: 'scheduled' | 'completed' | 'cancelled' | 'pending';
  originalInput: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  category?: string;
  tags?: string;
  energyLevel?: 'high' | 'medium' | 'low';
  isRecurring?: boolean;
  recurrencePattern?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  extendedProps: {
    source: 'task' | 'external';
    taskId?: string;
    externalId?: string;
    eventType: 'task' | 'external';
    duration?: number;
    priority?: string;
    status?: string;
    description?: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CreateTaskRequest {
  input: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  priority?: 'low' | 'medium' | 'high';
  status?: 'scheduled' | 'completed' | 'cancelled' | 'pending';
}

export interface TimeSlot {
  start: string;
  end: string;
  date: string;
}

// Task API functions
export const taskApi = {
  // Create a new task from natural language input
  create: async (input: string): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>('/tasks', { input });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to create task');
    }
    return response.data.data!;
  },

  // Get all tasks
  getAll: async (params?: {
    status?: string;
    priority?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<Task[]> => {
    const response = await api.get<ApiResponse<Task[]>>('/tasks', { params });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch tasks');
    }
    return response.data.data!;
  },

  // Get a specific task
  getById: async (id: string): Promise<Task> => {
    const response = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch task');
    }
    return response.data.data!;
  },

  // Update a task
  update: async (id: string, updates: UpdateTaskRequest): Promise<Task> => {
    const response = await api.put<ApiResponse<Task>>(`/tasks/${id}`, updates);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update task');
    }
    return response.data.data!;
  },

  // Delete a task
  delete: async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse<void>>(`/tasks/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete task');
    }
  },

  // Check availability for a specific date
  checkAvailability: async (date: string, duration?: number): Promise<TimeSlot | null> => {
    const response = await api.get<ApiResponse<TimeSlot>>(`/tasks/availability/${date}`, {
      params: { duration }
    });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to check availability');
    }
    return response.data.data || null;
  },
};

// Calendar API functions
export const calendarApi = {
  // Get all calendar events
  getEvents: async (params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<CalendarEvent[]> => {
    const response = await api.get<ApiResponse<CalendarEvent[]>>('/calendar/events', { params });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch calendar events');
    }
    return response.data.data!;
  },

  // Sync with external calendar
  sync: async (calendarUrl: string, username: string, password: string): Promise<any> => {
    const response = await api.post<ApiResponse<any>>('/calendar/sync', {
      calendar_url: calendarUrl,
      username,
      password,
    });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to sync calendar');
    }
    return response.data.data;
  },

  // Get available time slots
  getAvailability: async (params: {
    start_date: string;
    end_date: string;
    duration?: number;
  }): Promise<TimeSlot[]> => {
    const response = await api.get<ApiResponse<TimeSlot[]>>('/calendar/availability', { params });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch availability');
    }
    return response.data.data!;
  },

  // Get sync settings
  getSyncSettings: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>('/calendar/settings');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch sync settings');
    }
    return response.data.data!;
  },

  // Update sync settings
  updateSyncSettings: async (id: number, updates: any): Promise<void> => {
    const response = await api.put<ApiResponse<void>>(`/calendar/settings/${id}`, updates);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update sync settings');
    }
  },

  // Create sync settings
  createSyncSettings: async (settings: {
    calendar_name: string;
    calendar_url: string;
    username?: string;
    password?: string;
    sync_frequency?: number;
  }): Promise<void> => {
    const response = await api.post<ApiResponse<void>>('/calendar/settings', settings);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to create sync settings');
    }
  },
};

// Health check
export const healthApi = {
  check: async (): Promise<{ success: boolean; message: string; timestamp: string }> => {
    const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/health`);
    return response.data;
  },
};

export default api;
