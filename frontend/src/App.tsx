import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { Calendar as CalendarIcon, List, RefreshCw, Clock, CheckCircle, Moon, Sun, BarChart3 } from 'lucide-react';
import TaskInput from './components/TaskInput';
import CalendarComponent from './components/CalendarView';
import TaskList from './components/TaskList';
import DailyPlanningView from './components/DailyPlanningView';
import TaskSearch from './components/TaskSearch';
import TaskTemplates from './components/TaskTemplates';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import FocusMode from './components/FocusMode';
import { healthApi, taskApi, Task } from './services/api';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import useDarkMode from './hooks/useDarkMode';
import useNotifications from './hooks/useNotifications';

type View = 'calendar' | 'tasks' | 'daily' | 'analytics';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('calendar');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const { isDark, toggle: toggleDarkMode } = useDarkMode();

  // Check API connection on component mount
  React.useEffect(() => {
    const checkConnection = async () => {
      try {
        await healthApi.check();
        setIsConnected(true);
        loadRecentTasks();
      } catch (error) {
        console.error('API connection failed:', error);
        setIsConnected(false);
      }
    };

    checkConnection();
  }, []);

  const handleTaskCreated = () => {
    setRefreshTrigger(prev => prev + 1);
    loadRecentTasks();
  };

  const loadRecentTasks = async () => {
    try {
      const tasks = await taskApi.getAll();
      setRecentTasks(tasks.slice(0, 3)); // Show last 3 tasks
    } catch (error) {
      console.error('Error loading recent tasks:', error);
    }
  };

  // Enable notifications for upcoming tasks
  useNotifications(recentTasks);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewTask: () => {
      // Focus on task input
      const taskInput = document.querySelector('textarea') as HTMLTextAreaElement;
      taskInput?.focus();
    },
    onTodayView: () => setCurrentView('daily'),
    onWeekView: () => setCurrentView('calendar'),
    onMonthView: () => setCurrentView('calendar'),
    onDailyView: () => setCurrentView('daily'),
    onRefresh: handleRefresh,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#16a34a',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#dc2626',
              secondary: '#fff',
            },
          },
        }}
      />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <CalendarIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Calendar Task Scheduler</h1>
                <p className="text-sm text-gray-600">Automatically schedule tasks from natural language</p>
                <a className="text-sm text-blue-600 underline" href="/daymark/index.html">
                  Open Daymark · standalone planner ↗
                </a>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  isConnected === null ? 'bg-yellow-400' : 
                  isConnected ? 'bg-green-400' : 'bg-red-400'
                }`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected === null ? 'Connecting...' : 
                   isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              <TaskSearch />
              
              <button
                onClick={toggleDarkMode}
                className="btn btn-secondary btn-sm"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              
              <button
                onClick={handleRefresh}
                className="btn btn-secondary btn-sm"
                title="Refresh data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentView('calendar')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                currentView === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              Calendar View
            </button>
            <button
              onClick={() => setCurrentView('tasks')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                currentView === 'tasks'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4" />
              Task List
            </button>
            <button
              onClick={() => setCurrentView('daily')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                currentView === 'daily'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              Daily Plan
            </button>
            <button
              onClick={() => setCurrentView('analytics')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                currentView === 'analytics'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {isConnected === false && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <div className="w-4 h-4 bg-red-400 rounded-full"></div>
              <span className="font-medium">Connection Error</span>
            </div>
            <p className="text-red-700 text-sm mt-1">
              Unable to connect to the backend API. Please make sure the server is running on port 5001.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task Input - Always visible */}
          <div className="lg:col-span-1">
            <TaskInput onTaskCreated={handleTaskCreated} />
            
            {/* Task Templates */}
            <div className="mt-6">
              <TaskTemplates onTaskCreated={handleTaskCreated} />
            </div>
            
            {/* Focus Mode */}
            <div className="mt-6">
              <FocusMode onSessionComplete={handleRefresh} />
            </div>
            
            {/* Recent Tasks Dashboard */}
            {recentTasks.length > 0 && (
              <div className="mt-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Recent Tasks
                    </h3>
                  </div>
                  <div className="card-body">
                    <div className="space-y-3">
                      {recentTasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{task.title}</div>
                            <div className="text-xs text-gray-500">
                              {new Date(task.startTime).toLocaleDateString()} at{' '}
                              {new Date(task.startTime).toLocaleTimeString([], { 
                                hour: 'numeric', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              task.priority === 'high' ? 'bg-red-100 text-red-700' :
                              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {task.priority}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              task.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                              task.status === 'completed' ? 'bg-green-100 text-green-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {task.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Calendar, Task List, Daily Plan, or Analytics */}
          <div className="lg:col-span-2">
            {currentView === 'calendar' ? (
              <CalendarComponent refreshTrigger={refreshTrigger} />
            ) : currentView === 'tasks' ? (
              <TaskList refreshTrigger={refreshTrigger} />
            ) : currentView === 'daily' ? (
              <DailyPlanningView refreshTrigger={refreshTrigger} />
            ) : (
              <AnalyticsDashboard refreshTrigger={refreshTrigger} />
            )}
          </div>
        </div>

        {/* Keyboard Shortcuts Help */}
        <div className="mt-8 card p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">⌨️ Keyboard Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-gray-600">
            <div><kbd className="px-2 py-1 bg-gray-100 rounded">N</kbd> New task</div>
            <div><kbd className="px-2 py-1 bg-gray-100 rounded">D</kbd> Daily plan</div>
            <div><kbd className="px-2 py-1 bg-gray-100 rounded">W</kbd> Week view</div>
            <div><kbd className="px-2 py-1 bg-gray-100 rounded">R</kbd> Refresh</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              <p>&copy; 2024 Calendar Task Scheduler MVP</p>
              <p className="mt-1">Built with React, Node.js, and natural language processing</p>
            </div>
            <div className="flex items-center gap-4">
              <span>Version 1.0.0</span>
              <a href="#" className="hover:text-blue-600">Documentation</a>
              <a href="#" className="hover:text-blue-600">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

