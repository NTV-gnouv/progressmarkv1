#!/bin/bash

# ProgressMark - Stop Both Backend & Frontend
# This script stops all running ProgressMark servers

echo "🛑 Stopping ProgressMark servers..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Read PIDs from files
BACKEND_PID_FILE="$SCRIPT_DIR/.backend.pid"
FRONTEND_PID_FILE="$SCRIPT_DIR/.frontend.pid"

# Function to kill process
kill_process() {
    local PID=$1
    local NAME=$2
    
    if [ -n "$PID" ] && kill -0 $PID 2>/dev/null; then
        echo -e "${BLUE}Stopping $NAME (PID: $PID)...${NC}"
        kill $PID 2>/dev/null
        
        # Wait for process to stop
        for i in {1..10}; do
            if ! kill -0 $PID 2>/dev/null; then
                echo -e "${GREEN}✅ $NAME stopped successfully${NC}"
                return 0
            fi
            sleep 1
        done
        
        # Force kill if still running
        echo -e "${YELLOW}⚠️  Force killing $NAME...${NC}"
        kill -9 $PID 2>/dev/null
        echo -e "${GREEN}✅ $NAME force stopped${NC}"
    else
        echo -e "${YELLOW}⚠️  $NAME is not running (PID: $PID)${NC}"
    fi
}

# Stop backend
if [ -f "$BACKEND_PID_FILE" ]; then
    BACKEND_PID=$(cat "$BACKEND_PID_FILE")
    kill_process $BACKEND_PID "Backend"
    rm -f "$BACKEND_PID_FILE"
else
    echo -e "${YELLOW}⚠️  No backend PID file found${NC}"
fi

# Stop frontend
if [ -f "$FRONTEND_PID_FILE" ]; then
    FRONTEND_PID=$(cat "$FRONTEND_PID_FILE")
    kill_process $FRONTEND_PID "Frontend"
    rm -f "$FRONTEND_PID_FILE"
else
    echo -e "${YELLOW}⚠️  No frontend PID file found${NC}"
fi

# Kill any remaining processes on ports 5000 and 3000
echo ""
echo -e "${BLUE}🔍 Checking for any remaining processes...${NC}"

if lsof -ti:5000 >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Found process on port 5000, killing...${NC}"
    lsof -ti:5000 | xargs kill -9 2>/dev/null
    echo -e "${GREEN}✅ Port 5000 cleared${NC}"
else
    echo -e "${GREEN}✅ Port 5000 is free${NC}"
fi

if lsof -ti:3000 >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Found process on port 3000, killing...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    echo -e "${GREEN}✅ Port 3000 cleared${NC}"
else
    echo -e "${GREEN}✅ Port 3000 is free${NC}"
fi

# Kill any node processes running npm run dev
echo ""
echo -e "${BLUE}🔍 Cleaning up any orphaned npm/node processes...${NC}"
pkill -f "npm run dev" 2>/dev/null && echo -e "${GREEN}✅ Cleaned up npm dev processes${NC}"
pkill -f "next dev" 2>/dev/null && echo -e "${GREEN}✅ Cleaned up Next.js dev processes${NC}"
pkill -f "nodemon" 2>/dev/null && echo -e "${GREEN}✅ Cleaned up nodemon processes${NC}"

echo ""
echo -e "${GREEN}=================================================="
echo -e "🎉 All ProgressMark servers stopped!"
echo -e "==================================================${NC}"
echo ""
echo -e "${BLUE}To start again, run:${NC} ${YELLOW}./start-all.sh${NC}"
echo ""
