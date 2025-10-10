import React, { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { taskApi } from '../services/api';
import toast from 'react-hot-toast';

interface TaskInputProps {
  onTaskCreated: () => void;
}

const TaskInput: React.FC<TaskInputProps> = ({ onTaskCreated }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) {
      toast.error('Please enter a task');
      return;
    }

    setIsLoading(true);
    
    try {
      await taskApi.create(input.trim());
      setInput('');
      toast.success('Task created and scheduled successfully!');
      onTaskCreated();
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create task');
    } finally {
      setIsLoading(false);
    }
  };

  const exampleTasks = [
    'Workout today at 8am',
    'Gym tomorrow morning',
    'Meeting with client at 2pm',
    'Buy groceries this evening',
    'Call mom tomorrow morning',
    'Doctor appointment next week',
    'Lunch with team Friday',
    'Study session this weekend'
  ];

  const [showExamples, setShowExamples] = useState(false);

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Smart Task Scheduler
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Just type what you need to do and when. We'll automatically schedule it for you!
        </p>
      </div>
      
      <div className="card-body">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="task-input" className="form-label">
              What do you need to do?
            </label>
            <textarea
              id="task-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Try: 'Workout today at 8am' or 'Gym tomorrow morning'"
              className="form-input form-textarea"
              rows={3}
              disabled={isLoading}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="btn btn-primary"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Scheduling...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={() => setShowExamples(!showExamples)}
              className="btn btn-secondary btn-sm"
            >
              {showExamples ? 'Hide' : 'Show'} Examples
            </button>
          </div>
        </form>

        {showExamples && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">💡 Smart examples - click to try:</h3>
            <div className="grid grid-cols-1 gap-2">
              {exampleTasks.map((example, index) => (
                <button
                  key={index}
                  onClick={() => setInput(example)}
                  className="text-left p-3 text-sm bg-blue-50 hover:bg-blue-100 rounded-md border border-blue-200 transition-colors"
                  disabled={isLoading}
                >
                  ✨ "{example}"
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="card-footer">
        <div className="text-xs text-gray-500">
          <p className="mb-1">
            <strong>🧠 Smart Features:</strong> We automatically detect activity types and find the best time slots!
          </p>
          <p>
            <strong>Examples:</strong> "Workout" → 60min, "Meeting" → 30min, "Gym" → 90min
          </p>
        </div>
      </div>
    </div>
  );
};

export default TaskInput;

