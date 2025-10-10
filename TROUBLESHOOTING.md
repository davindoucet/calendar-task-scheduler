# Troubleshooting Guide

## Common Issues and Solutions

### ❌ "Unable to connect to the backend API"

**Problem:** Frontend can't reach the backend server.

**Solutions:**
1. **Check if backend is running:**
   ```bash
   curl http://localhost:5001/health
   ```
   Should return: `{"success":true,"message":"Calendar Task Scheduler API is running"...}`

2. **Start the backend:**
   ```bash
   cd backend
   node src/server.js
   ```

3. **Check the port:**
   - Backend runs on **port 5001** (not 5000)
   - Port 5000 conflicts with macOS AirPlay Receiver

### ❌ Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use`

**Solutions:**

1. **For port 5001 (backend):**
   ```bash
   lsof -ti:5001 | xargs kill -9
   ```

2. **For port 3000 (frontend):**
   ```bash
   lsof -ti:3000 | xargs kill -9
   ```

3. **Kill all node processes:**
   ```bash
   pkill -f node
   ```

### ❌ Database Errors

**Problem:** `SQLITE_ERROR: no such column`

**Solution:** Delete and recreate the database:
```bash
rm -rf backend/data
cd backend && node src/server.js
```
The database will be recreated automatically with the correct schema.

### ❌ Frontend Won't Start

**Problem:** `npm start` fails or shows errors

**Solutions:**

1. **Clear node_modules and reinstall:**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Clear React cache:**
   ```bash
   cd frontend
   rm -rf node_modules/.cache
   npm start
   ```

### ❌ Calendar Events Not Showing

**Problem:** Tasks are created but don't appear on calendar

**Solutions:**

1. **Refresh the calendar:**
   - Click the refresh button in the app
   - Or reload the page (Cmd+R)

2. **Check the console:**
   - Open browser DevTools (F12)
   - Look for errors in Console tab

3. **Verify backend is returning data:**
   ```bash
   curl http://localhost:5001/api/calendar/events
   ```

### ❌ Tasks Have Wrong Duration

**Problem:** All tasks show 30 minutes instead of smart durations

**Solution:** This was fixed! Make sure you're running the latest code:
- Backend should use the updated `nlpService.js`
- Check that `extractDuration()` returns `null` instead of `30`

### ❌ Can't Edit Tasks by Clicking

**Problem:** Clicking calendar events doesn't open edit modal

**Solutions:**

1. **Make sure you're clicking on a task (not empty space)**
   - Tasks show as colored blocks on the calendar

2. **Check browser console for errors:**
   - Press F12 to open DevTools
   - Look for JavaScript errors

3. **Verify TaskEditModal is imported:**
   - Check `CalendarView.tsx` has the import

## Startup Checklist

Before starting the app, verify:

- [ ] Node.js is installed (`node --version`)
- [ ] npm is installed (`npm --version`)
- [ ] Dependencies are installed in both frontend and backend
- [ ] Port 5001 is available (backend)
- [ ] Port 3000 is available (frontend)

## Quick Commands

### Start Everything
```bash
./start.sh
```

### Start Backend Only
```bash
cd backend && node src/server.js
```

### Start Frontend Only
```bash
cd frontend && npm start
```

### Check What's Running
```bash
lsof -i :5001  # Backend
lsof -i :3000  # Frontend
```

### View Backend Logs
Backend logs appear in the terminal where you started it.
Look for:
- `🚀 Calendar Task Scheduler API running on port 5001`
- `Connected to SQLite database`
- `Database tables created successfully`

### View Frontend Logs
Frontend logs appear in:
1. Terminal (build/compilation logs)
2. Browser DevTools Console (runtime logs)

## Getting Help

If you're still having issues:

1. **Check the logs** in both backend and frontend terminals
2. **Look for error messages** in browser console (F12)
3. **Verify all files** are saved and up-to-date
4. **Try restarting** both servers

## Reset Everything

If all else fails, complete reset:

```bash
# Stop all servers
pkill -f node

# Delete all data
rm -rf backend/data
rm -rf frontend/node_modules
rm -rf backend/node_modules
rm -rf node_modules

# Reinstall
npm install
cd backend && npm install
cd ../frontend && npm install

# Restart
cd ..
./start.sh
```

## Known Issues

### macOS Port 5000 Conflict
- **Issue:** Port 5000 is used by macOS AirPlay Receiver
- **Solution:** We use port 5001 instead
- **Status:** ✅ Fixed

### Calendar Events Description Column
- **Issue:** Old database missing description column
- **Solution:** Delete `backend/data` folder to recreate
- **Status:** ✅ Fixed

### Duration Inference Not Working
- **Issue:** All tasks got 30min default duration
- **Solution:** Updated `extractDuration()` to return `null`
- **Status:** ✅ Fixed

## Performance Tips

1. **Clear old tasks** regularly to keep database small
2. **Use filters** in task list to find tasks quickly
3. **Refresh calendar** if events seem out of sync
4. **Close unused browser tabs** to free up memory

## Browser Compatibility

Tested and working on:
- ✅ Chrome/Edge (Chromium)
- ✅ Safari
- ✅ Firefox

## System Requirements

- **Node.js:** v14 or higher
- **npm:** v6 or higher
- **OS:** macOS, Linux, or Windows
- **Browser:** Modern browser with ES6 support
- **RAM:** 2GB minimum
- **Disk:** 500MB for node_modules

---

**Still need help?** Check the logs and error messages - they usually tell you exactly what's wrong!
