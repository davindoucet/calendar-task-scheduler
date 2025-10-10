# Calendar Task Scheduler - Features Guide

## 🎉 **New Features Added**

### **1. Click-to-Edit Calendar Events**
- **Click any task** on the calendar to open an edit modal
- Full-featured modal with all task details
- Real-time updates reflected on calendar

### **2. Task Edit Modal**
The modal allows you to edit:

#### **Basic Information**
- ✏️ **Task Title** - Change the name of your task
- 📝 **Description** - Add detailed notes about the task

#### **Time Management**
- 🕐 **Start Time** - Pick exact date and time
- 🕑 **End Time** - Adjust when task ends
- ⏱️ **Duration** - Set task length in minutes
- 🎯 **Quick Duration Buttons**: 30m, 1h, 1.5h, 2h

#### **Priority Levels**
- 🟢 **Low Priority** - For optional or low-importance tasks
- 🟡 **Medium Priority** - Default for most tasks
- 🔴 **High Priority** - For urgent/critical tasks

#### **Task Status**
- 📅 **Scheduled** - Task is planned
- ⏳ **Pending** - Task is waiting
- ✅ **Completed** - Task is done
- ❌ **Cancelled** - Task is cancelled

#### **Actions**
- 💾 **Save Changes** - Update the task
- 🗑️ **Delete** - Remove the task completely
- ❎ **Cancel** - Close without saving

### **3. Smart Duration Inference** 
Tasks automatically get appropriate durations based on activity type:

| Activity Type | Auto Duration |
|--------------|---------------|
| Gym | 90 minutes |
| Workout | 60 minutes |
| Exercise | 45 minutes |
| Meeting | 60 minutes |
| Call | 30 minutes |
| Lunch | 60 minutes |
| Dinner | 90 minutes |
| Shopping | 120 minutes |
| Study | 120 minutes |
| Work/Project | 180 minutes |

### **4. Enhanced Natural Language Processing**

#### **Time Expressions**
- "tomorrow morning" → 9:00 AM next day
- "this evening" → 6:00 PM today
- "next week" → Next Monday
- "this weekend" → This Saturday
- "at 3pm" → 3:00 PM
- "at 2:30pm" → 2:30 PM

#### **Priority Detection**
- "urgent task" → High priority
- "critical meeting" → High priority
- "emergency" → High priority
- "optional task" → Low priority
- "whenever" → Low priority

#### **Duration Parsing**
- "1 hour meeting" → 60 minutes
- "30 minute call" → 30 minutes
- "2 hours" → 120 minutes
- "half an hour" → 30 minutes

### **5. Visual Enhancements**

#### **Priority Color Coding**
- 🔴 **Red** - High priority tasks
- 🟡 **Yellow** - Medium priority tasks
- 🟢 **Green** - Low priority tasks
- ⚪ **Gray** - External calendar events

#### **Calendar Views**
- 📅 **Month View** - See the whole month
- 📊 **Week View** - Detailed weekly schedule
- 📋 **Day View** - Hour-by-hour breakdown

#### **Task List Features**
- Filter by status (All, Scheduled, Pending, Completed)
- Quick actions: Complete, Cancel, Delete
- Shows original natural language input
- Priority and status badges

### **6. Recent Tasks Dashboard**
- See your 3 most recent tasks
- Quick view of priority and status
- Appears in the sidebar

## 🚀 **How to Use**

### **Adding a Task**
1. Type your task in natural language
2. Example: "Gym workout tomorrow at 8am"
3. Click "Add Task"
4. Task automatically appears on calendar with smart duration

### **Editing a Task**
1. Click on any task in the calendar
2. Edit modal opens with all details
3. Change any field you want
4. Click "Save Changes"

### **Managing Tasks**
- **From Calendar**: Click task → Edit → Save/Delete
- **From Task List**: Use action buttons (Complete, Cancel, Delete)
- **Filter Tasks**: Use dropdown to filter by status

### **Quick Duration Changes**
When editing a task:
1. Click one of the quick buttons (30m, 1h, 1.5h, 2h)
2. Or manually enter minutes
3. End time updates automatically

## 💡 **Tips & Tricks**

### **Natural Language Examples**
```
"Gym session tomorrow morning"
"Team meeting at 2pm next Monday"
"Urgent: Finish report by Friday"
"Doctor appointment next week"
"Lunch with client at noon"
"Study session this weekend"
```

### **Priority Keywords**
- Use "urgent", "critical", "emergency" for high priority
- Use "optional", "whenever", "someday" for low priority
- Default is medium priority

### **Time Keywords**
- "morning" = 9:00 AM
- "afternoon" = 2:00 PM
- "evening" = 6:00 PM
- "night" = 9:00 PM

## 🎨 **UI Features**

### **Responsive Design**
- Works on desktop and mobile
- Adaptive layout
- Touch-friendly buttons

### **Real-time Updates**
- Calendar refreshes after changes
- Task list updates automatically
- No page reload needed

### **Visual Feedback**
- Success toasts for completed actions
- Error messages for failures
- Loading states during operations

## 🔮 **Future Enhancements** (Stretch Goals)

- [ ] Drag-and-drop to reschedule tasks
- [ ] Recurring tasks (daily, weekly, monthly)
- [ ] Task templates
- [ ] Apple Calendar sync (CalDAV)
- [ ] Email/SMS reminders
- [ ] Task notes and attachments
- [ ] Collaboration features
- [ ] Mobile app
- [ ] Dark mode
- [ ] Export to PDF/CSV

## 📊 **Current Status**

✅ **Fully Functional MVP**
- Natural language task input
- Smart auto-scheduling
- Calendar visualization
- Task management (CRUD)
- Priority levels
- Status tracking
- Click-to-edit modal
- Duration management
- Real-time updates

## 🎯 **Quick Reference**

### **Keyboard Shortcuts** (Future)
- `N` - New task
- `Esc` - Close modal
- `Ctrl+S` - Save changes

### **API Endpoints**
- `POST /api/tasks` - Create task
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/calendar/events` - Get calendar events

### **Ports**
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5001`

---

**Enjoy your smart calendar task scheduler!** 🎉
