import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, Calendar as CalendarIcon } from 'lucide-react';
import { Task, taskApi } from '../services/api';
import toast from 'react-hot-toast';

interface TaskSearchProps {
  onTaskSelect?: (task: Task) => void;
}

const TaskSearch: React.FC<TaskSearchProps> = ({ onTaskSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  
  // Filters
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  const fetchAllTasks = async () => {
    try {
      const tasks = await taskApi.getAll();
      setAllTasks(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
    }
  };

  const filterTasks = useCallback(() => {
    let filtered = [...allTasks];

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.originalInput.toLowerCase().includes(query)
      );
    }

    // Priority filter
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(task => task.priority === selectedPriority);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(task => task.status === selectedStatus);
    }

    // Date filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekFromNow = new Date(today);
    weekFromNow.setDate(weekFromNow.getDate() + 7);

    if (dateFilter === 'today') {
      filtered = filtered.filter(task => {
        const taskDate = new Date(task.startTime);
        return taskDate >= today && taskDate < tomorrow;
      });
    } else if (dateFilter === 'tomorrow') {
      filtered = filtered.filter(task => {
        const taskDate = new Date(task.startTime);
        const dayAfterTomorrow = new Date(tomorrow);
        dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
        return taskDate >= tomorrow && taskDate < dayAfterTomorrow;
      });
    } else if (dateFilter === 'week') {
      filtered = filtered.filter(task => {
        const taskDate = new Date(task.startTime);
        return taskDate >= today && taskDate < weekFromNow;
      });
    } else if (dateFilter === 'overdue') {
      filtered = filtered.filter(task => {
        const taskDate = new Date(task.startTime);
        return taskDate < now && task.status !== 'completed' && task.status !== 'cancelled';
      });
    }

    setFilteredTasks(filtered);
  }, [searchQuery, allTasks, selectedPriority, selectedStatus, dateFilter]);

  useEffect(() => {
    if (isOpen) {
      fetchAllTasks();
    }
  }, [isOpen]);

  useEffect(() => {
    filterTasks();
  }, [filterTasks]);

  const handleTaskClick = (task: Task) => {
    onTaskSelect?.(task);
    setIsOpen(false);
    setSearchQuery('');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedPriority('all');
    setSelectedStatus('all');
    setDateFilter('all');
  };

  const hasActiveFilters = selectedPriority !== 'all' || selectedStatus !== 'all' || dateFilter !== 'all';

  return (
    <div className="relative">
      {/* Search Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary flex items-center gap-2"
      >
        <Search className="w-4 h-4" />
        Search Tasks
        {hasActiveFilters && (
          <span className="ml-1 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
            {filteredTasks.length}
          </span>
        )}
      </button>

      {/* Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-4 pt-20">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks by title, description, or original input..."
                    className="form-input pl-10 pr-10"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                {/* Date Filter */}
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="text-sm border rounded-md px-3 py-1"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="tomorrow">Tomorrow</option>
                  <option value="week">This Week</option>
                  <option value="overdue">Overdue</option>
                </select>

                {/* Priority Filter */}
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className="text-sm border rounded-md px-3 py-1"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                {/* Status Filter */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-sm border rounded-md px-3 py-1"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-700 px-3 py-1"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="overflow-y-auto max-h-[60vh] p-4">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {searchQuery || hasActiveFilters ? 'No tasks found' : 'Start typing to search...'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className="w-full text-left p-4 rounded-lg border hover:border-blue-300 hover:bg-blue-50 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          {task.description && (
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="w-3 h-3" />
                              {new Date(task.startTime).toLocaleDateString()} at{' '}
                              {new Date(task.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                            </span>
                            <span>{task.duration}min</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            task.priority === 'high' ? 'bg-red-100 text-red-700' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {task.priority}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            task.status === 'completed' ? 'bg-green-100 text-green-700' :
                            task.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                            task.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {filteredTasks.length > 0 && (
              <div className="p-4 border-t bg-gray-50">
                <p className="text-sm text-gray-600">
                  Found {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
                  {searchQuery && ` matching "${searchQuery}"`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskSearch;
