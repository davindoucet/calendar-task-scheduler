# Calendar Task Scheduler MVP

A simple calendar web app that automatically schedules tasks from natural language input.

## Features

### MVP Core Features
- **Task Input**: Natural language task entry (e.g., "Gym at 6pm tomorrow")
- **Auto-Scheduling**: Automatically places tasks into available time slots
- **Calendar UI**: Week/month view with FullCalendar.js
- **Apple Calendar Integration**: Sync with Apple Calendar via CalDAV/iCloud API

### Stretch Goals (Future)
- Priority levels for tasks
- Auto-rescheduling for conflicts
- Reminders/notifications
- Mobile-responsive design

## Tech Stack

- **Frontend**: React + FullCalendar.js
- **Backend**: Node.js + Express
- **Database**: SQLite (MVP) / PostgreSQL
- **Calendar Sync**: CalDAV / iCloud API

## Project Structure

```
/
├── frontend/          # React application
├── backend/           # Node.js/Express server
├── shared/            # Shared utilities and types
├── package.json       # Root package.json for workspace management
└── README.md
```

## Getting Started

### Quick Start (Recommended)
```bash
./start.sh
```
This will start both backend and frontend servers automatically!

### Manual Start
1. **Terminal 1 - Backend:**
   ```bash
   cd backend
   node src/server.js
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm start
   ```

3. **Open your browser:** http://localhost:3000

### First Time Setup
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

## API Endpoints

- `POST /api/tasks` - Create new task
- `GET /api/tasks` - Get all tasks
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/calendar/events` - Get calendar events
- `POST /api/calendar/sync` - Sync with Apple Calendar

## Servers

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5001 (changed from 5000 to avoid conflicts with macOS AirPlay)

