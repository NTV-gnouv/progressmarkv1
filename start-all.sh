#!/bin/bash

# ProgressMark - Start Both Backend & Frontend
# This script starts both backend and frontend servers concurrently

echo "🚀 Starting ProgressMark Full Stack Application..."
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if port is in use
check_port() {
    lsof -i:$1 >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${YELLOW}⚠️  Node.js version is $NODE_VERSION. Recommended version is 18+${NC}"
fi

echo -e "${GREEN}✅ Node.js $(node -v) and npm $(npm -v) found${NC}"

# Check if directories exist
if [ ! -d "$BACKEND_DIR" ]; then
    echo -e "${RED}❌ Backend directory not found at $BACKEND_DIR${NC}"
    exit 1
fi

if [ ! -d "$FRONTEND_DIR" ]; then
    echo -e "${RED}❌ Frontend directory not found at $FRONTEND_DIR${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Backend and Frontend directories found${NC}"

# Check if ports are available
if check_port 5000; then
    echo -e "${YELLOW}⚠️  Port 5000 (Backend) is already in use. Killing process...${NC}"
    lsof -ti:5000 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

if check_port 3000; then
    echo -e "${YELLOW}⚠️  Port 3000 (Frontend) is already in use. Killing process...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

echo -e "${GREEN}✅ Ports 5000 and 3000 are available${NC}"

# Check if node_modules exist
echo ""
echo -e "${BLUE}📦 Checking dependencies...${NC}"

if [ ! -d "$BACKEND_DIR/node_modules" ]; then
    echo -e "${YELLOW}⚠️  Backend dependencies not found. Installing...${NC}"
    cd "$BACKEND_DIR"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install backend dependencies${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Backend dependencies found${NC}"
fi

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo -e "${YELLOW}⚠️  Frontend dependencies not found. Installing...${NC}"
    cd "$FRONTEND_DIR"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Frontend dependencies found${NC}"
fi

# Check environment files
echo ""
echo -e "${BLUE}🔐 Checking environment files...${NC}"

if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo -e "${YELLOW}⚠️  Backend .env file not found${NC}"
    if [ -f "$SCRIPT_DIR/.env" ]; then
        echo -e "${BLUE}📋 Copying .env from root to backend...${NC}"
        cp "$SCRIPT_DIR/.env" "$BACKEND_DIR/.env"
        echo -e "${GREEN}✅ Backend .env copied${NC}"
    else
        echo -e "${RED}❌ No .env file found. Please create one.${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ Backend .env found${NC}"
fi

if [ ! -f "$FRONTEND_DIR/.env.local" ]; then
    echo -e "${YELLOW}⚠️  Frontend .env.local not found. Creating default...${NC}"
    cat > "$FRONTEND_DIR/.env.local" << EOF
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_NAME=ProgressMark
NEXT_PUBLIC_APP_URL=http://localhost:3000
EOF
    echo -e "${GREEN}✅ Frontend .env.local created${NC}"
else
    echo -e "${GREEN}✅ Frontend .env.local found${NC}"
fi

# Create log directory
LOG_DIR="$SCRIPT_DIR/logs"
mkdir -p "$LOG_DIR"

# Start backend
echo ""
echo -e "${BLUE}🔧 Starting Backend Server (Port 5000)...${NC}"
cd "$BACKEND_DIR"
npm run dev > "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✅ Backend started with PID: $BACKEND_PID${NC}"

# Wait for backend to be ready
echo -e "${BLUE}⏳ Waiting for backend to be ready...${NC}"
sleep 3

# Check if backend is running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Backend failed to start. Check logs at $LOG_DIR/backend.log${NC}"
    tail -n 20 "$LOG_DIR/backend.log"
    exit 1
fi

# Test backend health
for i in {1..10}; do
    if curl -s http://localhost:5000/health >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is healthy and responding${NC}"
        break
    fi
    if [ $i -eq 10 ]; then
        echo -e "${RED}❌ Backend health check failed${NC}"
        tail -n 20 "$LOG_DIR/backend.log"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    sleep 1
done

# Start frontend
echo ""
echo -e "${BLUE}🎨 Starting Frontend Server (Port 3000)...${NC}"
cd "$FRONTEND_DIR"
npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✅ Frontend started with PID: $FRONTEND_PID${NC}"

# Wait for frontend to be ready
echo -e "${BLUE}⏳ Waiting for frontend to be ready...${NC}"
sleep 5

# Check if frontend is running
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo -e "${RED}❌ Frontend failed to start. Check logs at $LOG_DIR/frontend.log${NC}"
    tail -n 20 "$LOG_DIR/frontend.log"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Test frontend
for i in {1..10}; do
    if curl -s http://localhost:3000 >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend is healthy and responding${NC}"
        break
    fi
    if [ $i -eq 10 ]; then
        echo -e "${RED}❌ Frontend health check failed${NC}"
        tail -n 20 "$LOG_DIR/frontend.log"
        kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
        exit 1
    fi
    sleep 1
done

# Save PIDs to file for stopping later
echo $BACKEND_PID > "$SCRIPT_DIR/.backend.pid"
echo $FRONTEND_PID > "$SCRIPT_DIR/.frontend.pid"

# Success message
echo ""
echo -e "${GREEN}=================================================="
echo -e "🎉 ProgressMark is now running!"
echo -e "==================================================${NC}"
echo ""
echo -e "${BLUE}📍 Access Points:${NC}"
echo -e "   🔧 Backend API:  ${GREEN}http://localhost:5000${NC}"
echo -e "   🎨 Frontend App: ${GREEN}http://localhost:3000${NC}"
echo -e "   📊 API Health:   ${GREEN}http://localhost:5000/health${NC}"
echo ""
echo -e "${BLUE}📋 Process IDs:${NC}"
echo -e "   Backend PID:  ${YELLOW}$BACKEND_PID${NC}"
echo -e "   Frontend PID: ${YELLOW}$FRONTEND_PID${NC}"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo -e "   Backend:  ${YELLOW}$LOG_DIR/backend.log${NC}"
echo -e "   Frontend: ${YELLOW}$LOG_DIR/frontend.log${NC}"
echo ""
echo -e "${BLUE}🛑 To stop both servers, run:${NC}"
echo -e "   ${YELLOW}./stop.sh${NC}"
echo -e "   or press ${YELLOW}Ctrl+C${NC} and then run ${YELLOW}./stop.sh${NC}"
echo ""
echo -e "${BLUE}📖 View logs in real-time:${NC}"
echo -e "   Backend:  ${YELLOW}tail -f $LOG_DIR/backend.log${NC}"
echo -e "   Frontend: ${YELLOW}tail -f $LOG_DIR/frontend.log${NC}"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"

# Keep script running and monitor processes
trap "echo ''; echo -e '${YELLOW}Stopping servers...${NC}'; ./stop.sh; exit" INT TERM

# Monitor processes
while true; do
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo -e "${RED}❌ Backend process died unexpectedly${NC}"
        echo -e "${YELLOW}Check logs: tail -f $LOG_DIR/backend.log${NC}"
        kill $FRONTEND_PID 2>/dev/null
        exit 1
    fi
    
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo -e "${RED}❌ Frontend process died unexpectedly${NC}"
        echo -e "${YELLOW}Check logs: tail -f $LOG_DIR/frontend.log${NC}"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    
    sleep 5
done
