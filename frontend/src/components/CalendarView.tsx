import React, { useEffect, useState, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarEvent, calendarApi, Task, taskApi } from '../services/api';
import toast from 'react-hot-toast';
import TaskEditModal from './TaskEditModal';

interface CalendarProps {
  refreshTrigger: number;
}

const Calendar: React.FC<CalendarProps> = ({ refreshTrigger }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'>('dayGridMonth');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const calendarRef = useRef<FullCalendar>(null);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const calendarEvents = await calendarApi.getEvents();
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load calendar events');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [refreshTrigger]);

  const handleEventClick = async (info: any) => {
    const event = info.event;
    const extendedProps = event.extendedProps;
    
    // Only allow editing tasks (not external events)
    if (extendedProps.source === 'task' && extendedProps.taskId) {
      try {
        const task = await taskApi.getById(extendedProps.taskId);
        setSelectedTask(task);
        setIsModalOpen(true);
      } catch (error) {
        console.error('Error fetching task:', error);
        toast.error('Failed to load task details');
      }
    } else {
      // For external events, just show info
      let message = `Title: ${event.title}\n`;
      message += `Time: ${event.start.toLocaleString()} - ${event.end.toLocaleString()}\n`;
      message += `Type: External Calendar Event`;
      alert(message);
    }
  };

  const handleDateClick = (info: any) => {
    const clickedDate = info.date;
    const formattedDate = clickedDate.toISOString().split('T')[0];
    
    // You could open a modal or navigate to task creation with pre-filled date
    console.log('Clicked date:', formattedDate);
  };

  const getEventColor = (extendedProps: any) => {
    if (extendedProps.source === 'task') {
      switch (extendedProps.priority) {
        case 'high':
          return '#dc2626'; // red
        case 'medium':
          return '#f59e0b'; // yellow
        case 'low':
          return '#16a34a'; // green
        default:
          return '#2563eb'; // blue
      }
    }
    return '#6b7280'; // gray for external events
  };

  const formattedEvents = events.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    allDay: event.allDay,
    backgroundColor: getEventColor(event.extendedProps),
    borderColor: getEventColor(event.extendedProps),
    textColor: '#ffffff',
    extendedProps: event.extendedProps,
  }));

  const handleTaskUpdated = () => {
    fetchEvents();
  };

  const handleTaskDeleted = () => {
    fetchEvents();
  };

  const handleEventDrop = async (info: any) => {
    const event = info.event;
    const extendedProps = event.extendedProps;
    
    if (extendedProps.source === 'task' && extendedProps.taskId) {
      try {
        const newStart = event.start;
        const newEnd = event.end;
        
        await taskApi.update(extendedProps.taskId, {
          startTime: newStart.toISOString(),
          endTime: newEnd.toISOString(),
        });
        
        toast.success('Task rescheduled successfully!');
        fetchEvents();
      } catch (error) {
        console.error('Error rescheduling task:', error);
        toast.error('Failed to reschedule task');
        info.revert(); // Revert the change on error
      }
    }
  };

  const handleEventResize = async (info: any) => {
    const event = info.event;
    const extendedProps = event.extendedProps;
    
    if (extendedProps.source === 'task' && extendedProps.taskId) {
      try {
        const newStart = event.start;
        const newEnd = event.end;
        const newDuration = Math.round((newEnd - newStart) / 60000); // Convert to minutes
        
        await taskApi.update(extendedProps.taskId, {
          startTime: newStart.toISOString(),
          endTime: newEnd.toISOString(),
          duration: newDuration,
        });
        
        toast.success('Task duration updated!');
        fetchEvents();
      } catch (error) {
        console.error('Error updating task duration:', error);
        toast.error('Failed to update task');
        info.revert(); // Revert the change on error
      }
    }
  };

  return (
    <>
      <TaskEditModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
      />
      
      <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Calendar</h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setCurrentView('dayGridMonth');
                calendarRef.current?.getApi().changeView('dayGridMonth');
              }}
              className={`btn btn-sm ${currentView === 'dayGridMonth' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Month
            </button>
            <button
              onClick={() => {
                setCurrentView('timeGridWeek');
                calendarRef.current?.getApi().changeView('timeGridWeek');
              }}
              className={`btn btn-sm ${currentView === 'timeGridWeek' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Week
            </button>
            <button
              onClick={() => {
                setCurrentView('timeGridDay');
                calendarRef.current?.getApi().changeView('timeGridDay');
              }}
              className={`btn btn-sm ${currentView === 'timeGridDay' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Day
            </button>
          </div>
        </div>
      </div>
      
      <div className="card-body p-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="spinner"></div>
            <span className="ml-2 text-gray-600">Loading calendar...</span>
          </div>
        ) : (
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={currentView}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: ''
            }}
            events={formattedEvents}
            eventClick={handleEventClick}
            dateClick={handleDateClick}
            height="auto"
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            businessHours={{
              daysOfWeek: [1, 2, 3, 4, 5], // Monday - Friday
              startTime: '09:00',
              endTime: '17:00',
            }}
            eventDisplay="block"
            eventTimeFormat={{
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            }}
            slotLabelFormat={{
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            }}
            nowIndicator={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            editable={true}
            eventOverlap={false}
            droppable={true}
            eventDrop={handleEventDrop}
            eventResize={handleEventResize}
            eventDidMount={(info) => {
              // Add custom styling or tooltips
              const element = info.el;
              const startTime = info.event.start ? info.event.start.toLocaleString() : 'TBD';
              element.title = `${info.event.title} - ${startTime}`;
            }}
          />
        )}
      </div>
      
      <div className="card-footer">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-600"></div>
              <span>High Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-600"></div>
              <span>Medium Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span>Low Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-600"></div>
              <span>External Events</span>
            </div>
          </div>
          <div className="text-gray-500">
            Click on events for details
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default Calendar;

