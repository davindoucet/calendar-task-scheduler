import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarEvent, calendarApi } from '../services/api';
import toast from 'react-hot-toast';

interface CalendarProps {
  refreshTrigger: number;
}

const Calendar: React.FC<CalendarProps> = ({ refreshTrigger }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'>('dayGridMonth');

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

  const handleEventClick = (info: any) => {
    const event = info.event;
    const extendedProps = event.extendedProps;
    
    let message = `Title: ${event.title}\n`;
    message += `Time: ${event.start.toLocaleString()} - ${event.end.toLocaleString()}\n`;
    
    if (extendedProps.description) {
      message += `Description: ${extendedProps.description}\n`;
    }
    
    if (extendedProps.source === 'task') {
      message += `Type: Task\n`;
      message += `Priority: ${extendedProps.priority || 'medium'}\n`;
      message += `Status: ${extendedProps.status || 'scheduled'}`;
    } else {
      message += `Type: External Calendar Event`;
    }
    
    alert(message);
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

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Calendar</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentView('dayGridMonth')}
              className={`btn btn-sm ${currentView === 'dayGridMonth' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Month
            </button>
            <button
              onClick={() => setCurrentView('timeGridWeek')}
              className={`btn btn-sm ${currentView === 'timeGridWeek' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Week
            </button>
            <button
              onClick={() => setCurrentView('timeGridDay')}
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
            selectable={false}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            editable={false}
            eventOverlap={false}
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
  );
};

export default Calendar;

