# Getting Started with Calendar Task Scheduler

## 🚀 Quick Start

Your Calendar Task Scheduler MVP is ready to use! Here's how to get started:

### 1. Start the Backend Server

```bash
cd backend
npm install
npm run dev
```

The backend will start on `http://localhost:5001`

### 2. Start the Frontend Application

```bash
cd frontend
npm install
npm start
```

The frontend will start on `http://localhost:3000`

### 3. Open Your Browser

Navigate to `http://localhost:3000` to use the application.

## 📋 How to Use

### Adding Tasks
1. Type a task in natural language in the "Add New Task" box
2. Examples:
   - "Gym at 6pm tomorrow"
   - "Finish report this week"
   - "Meeting with client next Monday at 2pm"
   - "Buy groceries this evening"

### Viewing Tasks
- **Calendar View**: See your tasks on a visual calendar
- **Task List**: View all tasks in a list format
- Switch between views using the navigation tabs

### Managing Tasks
- Click on calendar events to see details
- Mark tasks as completed or cancelled from the task list
- Delete tasks you no longer need

## 🛠️ Features Implemented

### ✅ MVP Core Features
- **Natural Language Task Input**: Type tasks in plain English
- **Auto-Scheduling**: Automatically finds available time slots
- **Calendar UI**: Beautiful calendar with FullCalendar.js
- **Task Management**: Create, view, update, and delete tasks
- **Responsive Design**: Works on desktop and mobile

### ✅ Technical Features
- **Backend API**: Node.js/Express server with RESTful endpoints
- **Database**: SQLite for data persistence
- **NLP Processing**: Parses natural language using chrono-node
- **Smart Scheduling**: Finds optimal time slots based on working hours
- **Real-time Updates**: Frontend automatically refreshes when tasks are added

## 🎯 Example Tasks to Try

Try these example tasks to see the natural language processing in action:

1. **"Gym at 6pm tomorrow"** - Schedules gym session for 6pm the next day
2. **"Finish report this week"** - Finds an available slot this week
3. **"Meeting with client next Monday at 2pm"** - Schedules for specific day/time
4. **"Buy groceries this evening"** - Schedules for evening today
5. **"Call mom tomorrow morning"** - Schedules for morning tomorrow
6. **"Review project proposal next Friday"** - Finds Friday slot
7. **"Dentist appointment next week"** - Finds available slot next week
8. **"Team lunch this Friday at noon"** - Schedules for Friday noon

## 🔧 API Endpoints

The backend provides these endpoints:

- `GET /health` - Health check
- `POST /api/tasks` - Create new task
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/calendar/events` - Get calendar events
- `GET /api/tasks/availability/:date` - Check availability

## 📁 Project Structure

```
/
├── backend/              # Node.js/Express API server
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── services/     # Business logic (NLP, scheduling)
│   │   ├── database/     # Database connection and schema
│   │   └── server.js     # Main server file
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API service layer
│   │   └── App.tsx       # Main app component
├── shared/               # Shared types and utilities
└── README.md
```

## 🚀 Next Steps (Stretch Goals)

For future development, consider implementing:

1. **Apple Calendar Integration**: CalDAV/iCloud API sync
2. **Priority Levels**: High/medium/low priority tasks
3. **Auto-rescheduling**: Handle conflicts automatically
4. **Notifications**: Email/SMS reminders
5. **Mobile App**: React Native or PWA
6. **User Accounts**: Multi-user support
7. **Recurring Tasks**: Daily/weekly/monthly tasks
8. **Time Blocking**: Reserve time for focused work

## 🐛 Troubleshooting

### Backend Issues
- Make sure port 5001 is available
- Check that SQLite database is created in `backend/data/`
- Verify all dependencies are installed with `npm install`

### Frontend Issues
- Make sure port 3000 is available
- Check that backend is running on port 5001
- Clear browser cache if you see connection errors

### Common Issues
- **Port conflicts**: Change ports in package.json files
- **Database errors**: Delete `backend/data/calendar.db` to reset
- **API errors**: Check browser console and backend logs

## 📞 Support

This is an MVP (Minimum Viable Product) designed to demonstrate the core concept of natural language task scheduling. The codebase is clean, modular, and ready for further development.

Enjoy your new calendar task scheduler! 🎉

