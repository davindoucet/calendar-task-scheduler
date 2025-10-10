import React, { useState } from 'react';
import { Zap, Plus, Clock, Flag, Briefcase, Dumbbell, Mail, Code, BookOpen, Coffee } from 'lucide-react';
import { taskApi } from '../services/api';
import toast from 'react-hot-toast';

interface Template {
  id: string;
  name: string;
  title: string;
  duration: number;
  priority: 'low' | 'medium' | 'high';
  category: string;
  icon: React.ReactNode;
  description: string;
}

interface TaskTemplatesProps {
  onTaskCreated: () => void;
}

const TaskTemplates: React.FC<TaskTemplatesProps> = ({ onTaskCreated }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const templates: Template[] = [
    {
      id: 'client-meeting',
      name: 'Client Meeting',
      title: 'Client Meeting',
      duration: 60,
      priority: 'high',
      category: 'work',
      icon: <Briefcase className="w-4 h-4" />,
      description: '1 hour meeting with client'
    },
    {
      id: 'code-review',
      name: 'Code Review',
      title: 'Code Review',
      duration: 30,
      priority: 'medium',
      category: 'work',
      icon: <Code className="w-4 h-4" />,
      description: '30 min code review session'
    },
    {
      id: 'workout',
      name: 'Workout',
      title: 'Gym Workout',
      duration: 90,
      priority: 'medium',
      category: 'health',
      icon: <Dumbbell className="w-4 h-4" />,
      description: '90 min gym session'
    },
    {
      id: 'email-time',
      name: 'Email Time',
      title: 'Process Emails',
      duration: 30,
      priority: 'low',
      category: 'work',
      icon: <Mail className="w-4 h-4" />,
      description: '30 min email processing'
    },
    {
      id: 'learning',
      name: 'Learning Session',
      title: 'Learning/Study',
      duration: 120,
      priority: 'medium',
      category: 'learning',
      icon: <BookOpen className="w-4 h-4" />,
      description: '2 hour learning session'
    },
    {
      id: 'break',
      name: 'Break',
      title: 'Take a Break',
      duration: 15,
      priority: 'low',
      category: 'personal',
      icon: <Coffee className="w-4 h-4" />,
      description: '15 min break'
    }
  ];

  const handleTemplateClick = async (template: Template) => {
    try {
      // Create task from template with smart scheduling
      const input = `${template.title} for ${template.duration} minutes`;
      await taskApi.create(input);
      toast.success(`${template.name} added to your calendar!`);
      onTaskCreated();
    } catch (error) {
      console.error('Error creating task from template:', error);
      toast.error('Failed to create task');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Quick Templates
          </h3>
          <span className="text-sm text-gray-500">
            {isExpanded ? 'Hide' : 'Show'} ({templates.length})
          </span>
        </button>
      </div>
      
      {isExpanded && (
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleTemplateClick(template)}
                className="text-left p-4 rounded-lg border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    template.priority === 'high' ? 'bg-red-100 text-red-600' :
                    template.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-green-100 text-green-600'
                  } group-hover:scale-110 transition-transform`}>
                    {template.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{template.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">{template.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {template.duration}min
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        template.priority === 'high' ? 'bg-red-100 text-red-700' :
                        template.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        <Flag className="w-3 h-3" />
                        {template.priority}
                      </span>
                    </div>
                  </div>
                  <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-800">
              💡 <strong>Tip:</strong> Click any template to instantly add it to your calendar with smart scheduling!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskTemplates;

