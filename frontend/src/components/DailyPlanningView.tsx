import React, { useEffect, useState } from 'react';
import { Target, CheckCircle, Clock, TrendingUp, Calendar as CalendarIcon, Flag } from 'lucide-react';
import { Task, taskApi } from '../services/api';
import toast from 'react-hot-toast';

interface DailyPlanningViewProps {
  refreshTrigger: number;
}

const DailyPlanningView: React.FC<DailyPlanningViewProps> = ({ refreshTrigger }) => {
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);
  const [topPriorities, setTopPriorities] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTodayTasks();
  }, [refreshTrigger]);

  const fetchTodayTasks = async () => {
    try {
      setIsLoading(true);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const allTasks = await taskApi.getAll({
        start_date: today.toISOString(),
        end_date: tomorrow.toISOString(),
      });

      setTodayTasks(allTasks);
      
      // Get top 3 priorities (high priority + not completed)
      const priorities = allTasks
        .filter(t => t.status !== 'completed' && t.status !== 'cancelled')
        .sort((a, b) => {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        })
        .slice(0, 3);
      
      setTopPriorities(priorities);
    } catch (error) {
      console.error('Error fetching today tasks:', error);
      toast.error('Failed to load daily plan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      const newStatus = task.status === 'completed' ? 'scheduled' : 'completed';
      await taskApi.update(task.id, { status: newStatus });
      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
      fetchTodayTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const completedTasks = todayTasks.filter(t => t.status === 'completed');
  const pendingTasks = todayTasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
  const totalTime = todayTasks.reduce((sum, t) => sum + t.duration, 0);
  const completedTime = completedTasks.reduce((sum, t) => sum + t.duration, 0);
  const completionRate = todayTasks.length > 0 ? (completedTasks.length / todayTasks.length) * 100 : 0;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-body flex items-center justify-center py-12">
          <div className="spinner"></div>
          <span className="ml-2 text-gray-600">Loading daily plan...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold">{todayTasks.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold">{completedTasks.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Time</p>
              <p className="text-2xl font-bold">{formatTime(totalTime)}</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Completion</p>
              <p className="text-2xl font-bold">{completionRate.toFixed(0)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 3 Priorities */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-red-500" />
            Today's Top 3 Priorities
          </h3>
        </div>
        <div className="card-body">
          {topPriorities.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No priorities set for today</p>
          ) : (
            <div className="space-y-3">
              {topPriorities.map((task, index) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200"
                >
                  <div className="flex items-center justify-center w-8 h-8 bg-red-500 text-white rounded-full font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(task.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} • {task.duration}min
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`p-2 rounded-full transition-colors ${
                      task.status === 'completed'
                        ? 'bg-green-500 text-white'
                        : 'bg-white text-gray-400 hover:text-green-500'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Today's Tasks */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">All Tasks Today</h3>
        </div>
        <div className="card-body">
          {todayTasks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No tasks scheduled for today</p>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    task.status === 'completed'
                      ? 'bg-gray-50 border-gray-200 opacity-60'
                      : 'bg-white border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      task.status === 'completed'
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-green-500'
                    }`}
                  >
                    {task.status === 'completed' && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(task.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} - 
                      {new Date(task.endTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} ({task.duration}min)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      <Flag className="w-3 h-3 inline mr-1" />
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {todayTasks.length > 0 && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Daily Progress</span>
            <span className="text-sm text-gray-600">
              {completedTasks.length} of {todayTasks.length} tasks • {formatTime(completedTime)} of {formatTime(totalTime)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyPlanningView;
