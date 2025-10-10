#!/bin/bash

# Calendar Task Scheduler - Startup Script
# This script starts both the backend and frontend servers

echo "🚀 Starting Calendar Task Scheduler..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Start backend
echo -e "${BLUE}📊 Starting backend server on port 5001...${NC}"
cd backend && node src/server.js &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait a moment for backend to start
sleep 3

# Start frontend
echo ""
echo -e "${BLUE}🎨 Starting frontend server on port 3000...${NC}"
cd ../frontend && npm start &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

# Wait a moment for frontend to start
sleep 5

echo ""
echo -e "${GREEN}✅ Both servers are starting!${NC}"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for user to press Ctrl+C
trap "echo ''; echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
