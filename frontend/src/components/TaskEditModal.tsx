import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Clock, Calendar as CalendarIcon, Flag, AlertCircle } from 'lucide-react';
import { Task, taskApi } from '../services/api';
import toast from 'react-hot-toast';

interface TaskEditModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: () => void;
  onTaskDeleted: () => void;
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({ 
  task, 
  isOpen, 
  onClose, 
  onTaskUpdated,
  onTaskDeleted 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [status, setStatus] = useState<'scheduled' | 'completed' | 'cancelled' | 'pending'>('scheduled');
  const [duration, setDuration] = useState(30);
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const categories = ['work', 'personal', 'health', 'learning', 'errands', 'social'];
  const commonTags = ['@home', '@office', '@computer', '@phone', '#urgent', '#important'];

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStartTime(formatDateTimeLocal(new Date(task.startTime)));
      setEndTime(formatDateTimeLocal(new Date(task.endTime)));
      setPriority(task.priority);
      setStatus(task.status);
      setDuration(task.duration);
    }
  }, [task]);

  const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSave = async () => {
    if (!task) return;

    setIsLoading(true);
    try {
      await taskApi.update(task.id, {
        title,
        description,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        duration,
        priority,
        status,
      });
      
      toast.success('Task updated successfully!');
      onTaskUpdated();
      onClose();
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setIsLoading(true);
    try {
      await taskApi.delete(task.id);
      toast.success('Task deleted successfully!');
      onTaskDeleted();
      onClose();
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDurationChange = (newDuration: number) => {
    setDuration(newDuration);
    // Auto-update end time based on new duration
    if (startTime) {
      const start = new Date(startTime);
      const end = new Date(start.getTime() + newDuration * 60000);
      setEndTime(formatDateTimeLocal(end));
    }
  };

  const handleStartTimeChange = (newStartTime: string) => {
    setStartTime(newStartTime);
    // Auto-update end time based on duration
    const start = new Date(newStartTime);
    const end = new Date(start.getTime() + duration * 60000);
    setEndTime(formatDateTimeLocal(end));
  };

  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Edit Task</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="form-label flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              placeholder="Enter task title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-input form-textarea"
              rows={3}
              placeholder="Add more details about this task..."
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Start Time
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label flex items-center gap-2">
                <Clock className="w-4 h-4" />
                End Time
              </label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="form-label flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              Duration (minutes)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="number"
                value={duration}
                onChange={(e) => handleDurationChange(parseInt(e.target.value))}
                className="form-input"
                min="5"
                step="5"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleDurationChange(30)}
                  className="btn btn-sm btn-secondary"
                >
                  30m
                </button>
                <button
                  onClick={() => handleDurationChange(60)}
                  className="btn btn-sm btn-secondary"
                >
                  1h
                </button>
                <button
                  onClick={() => handleDurationChange(90)}
                  className="btn btn-sm btn-secondary"
                >
                  1.5h
                </button>
                <button
                  onClick={() => handleDurationChange(120)}
                  className="btn btn-sm btn-secondary"
                >
                  2h
                </button>
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="form-label flex items-center gap-2">
              <Flag className="w-4 h-4" />
              Priority
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setPriority('low')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  priority === 'low'
                    ? 'bg-green-600 text-white'
                    : 'bg-green-50 text-green-700 hover:bg-green-100'
                }`}
              >
                Low
              </button>
              <button
                onClick={() => setPriority('medium')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  priority === 'medium'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                }`}
              >
                Medium
              </button>
              <button
                onClick={() => setPriority('high')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  priority === 'high'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                High
              </button>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="form-label">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="form-input"
            >
              <option value="scheduled">Scheduled</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="form-label">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-input"
            >
              <option value="">No Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="form-label">Tags</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {commonTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const currentTags = tags.split(',').map(t => t.trim()).filter(Boolean);
                    if (currentTags.includes(tag)) {
                      setTags(currentTags.filter(t => t !== tag).join(', '));
                    } else {
                      setTags([...currentTags, tag].join(', '));
                    }
                  }}
                  className={`px-2 py-1 text-xs rounded-full transition-colors ${
                    tags.includes(tag)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="form-input"
              placeholder="Add tags separated by commas..."
            />
          </div>

          {/* Original Input */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">Original Input:</p>
            <p className="text-sm text-gray-700 italic">"{task.originalInput}"</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="btn btn-danger flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isLoading || !title.trim()}
              className="btn btn-primary flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskEditModal;
