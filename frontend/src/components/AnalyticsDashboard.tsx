import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Clock, Target, Award } from 'lucide-react';
import { Task, taskApi } from '../services/api';

interface AnalyticsDashboardProps {
  refreshTrigger: number;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ refreshTrigger }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, [refreshTrigger]);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const allTasks = await taskApi.getAll();
      setTasks(allTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const weekTasks = tasks.filter(t => new Date(t.createdAt) >= weekAgo);
  const monthTasks = tasks.filter(t => new Date(t.createdAt) >= monthAgo);

  const completedTasks = tasks.filter(t => t.status === 'completed');
  const weekCompleted = weekTasks.filter(t => t.status === 'completed');
  const monthCompleted = monthTasks.filter(t => t.status === 'completed');

  const totalTime = tasks.reduce((sum, t) => sum + t.duration, 0);
  const completedTime = completedTasks.reduce((sum, t) => sum + t.duration, 0);
  const weekTime = weekCompleted.reduce((sum, t) => sum + t.duration, 0);

  const completionRate = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;
  const weekCompletionRate = weekTasks.length > 0 ? (weekCompleted.length / weekTasks.length) * 100 : 0;

  // Tasks by priority
  const highPriority = tasks.filter(t => t.priority === 'high').length;
  const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
  const lowPriority = tasks.filter(t => t.priority === 'low').length;

  // Most productive day
  const tasksByDay: { [key: string]: number } = {};
  completedTasks.forEach(task => {
    const day = new Date(task.completedAt || task.updatedAt).toLocaleDateString('en-US', { weekday: 'long' });
    tasksByDay[day] = (tasksByDay[day] || 0) + 1;
  });
  const mostProductiveDay = Object.entries(tasksByDay).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-body flex items-center justify-center py-12">
          <div className="spinner"></div>
          <span className="ml-2 text-gray-600">Loading analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Productivity Analytics
          </h2>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Tasks</p>
              <p className="text-3xl font-bold">{tasks.length}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">All time</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-green-100 rounded-lg">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold">{completedTasks.length}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">{completionRate.toFixed(0)}% completion rate</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Time Tracked</p>
              <p className="text-3xl font-bold">{formatTime(completedTime)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">Completed tasks</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">This Week</p>
              <p className="text-3xl font-bold">{weekCompleted.length}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">{weekCompletionRate.toFixed(0)}% completion</p>
        </div>
      </div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">This Week</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Tasks Created:</span>
                <span className="font-bold">{weekTasks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Tasks Completed:</span>
                <span className="font-bold text-green-600">{weekCompleted.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Time Spent:</span>
                <span className="font-bold">{formatTime(weekTime)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Completion Rate:</span>
                <span className="font-bold">{weekCompletionRate.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">This Month</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Tasks Created:</span>
                <span className="font-bold">{monthTasks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Tasks Completed:</span>
                <span className="font-bold text-green-600">{monthCompleted.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Most Productive Day:</span>
                <span className="font-bold">{mostProductiveDay}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Average per Week:</span>
                <span className="font-bold">{Math.round(monthCompleted.length / 4)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">Tasks by Priority</h3>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-600">High Priority</span>
                <span className="text-sm font-bold">{highPriority} tasks</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${tasks.length > 0 ? (highPriority / tasks.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-yellow-600">Medium Priority</span>
                <span className="text-sm font-bold">{mediumPriority} tasks</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full"
                  style={{ width: `${tasks.length > 0 ? (mediumPriority / tasks.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-600">Low Priority</span>
                <span className="text-sm font-bold">{lowPriority} tasks</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${tasks.length > 0 ? (lowPriority / tasks.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            💡 Productivity Insights
          </h3>
        </div>
        <div className="card-body">
          <div className="space-y-3">
            {weekCompletionRate >= 80 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  🎉 <strong>Great work!</strong> You're completing {weekCompletionRate.toFixed(0)}% of your tasks this week!
                </p>
              </div>
            )}
            
            {weekCompletionRate < 50 && weekTasks.length > 0 && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  💪 <strong>Keep pushing!</strong> Try breaking tasks into smaller chunks for better completion rates.
                </p>
              </div>
            )}

            {highPriority > mediumPriority + lowPriority && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  🎯 <strong>Tip:</strong> You have many high-priority tasks. Consider delegating or postponing some.
                </p>
              </div>
            )}

            {weekTime > 0 && (
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-sm text-purple-800">
                  ⏱️ <strong>Time invested:</strong> You've spent {formatTime(weekTime)} on tasks this week!
                </p>
              </div>
            )}

            {tasks.length === 0 && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-800">
                  📝 <strong>Get started!</strong> Add your first task to start tracking your productivity.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;

