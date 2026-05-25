#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🪙  Crypto Planet - Starting Application${NC}"
echo ""

# Function to handle Ctrl+C
trap cleanup INT
cleanup() {
    echo -e "\n${YELLOW}Shutting down servers...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Check if node_modules exist in backend
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    cd backend
    npm install
    cd ..
fi

# Check if node_modules exist in frontend
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd frontend
    npm install
    cd ..
fi

# Start backend
echo -e "${GREEN}Starting backend server...${NC}"
cd backend
npm start &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
echo -e "${GREEN}Starting frontend server...${NC}"
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo -e "${GREEN}✅ Application started!${NC}"
echo -e "${YELLOW}Backend:${NC} http://localhost:5000"
echo -e "${YELLOW}Frontend:${NC} http://localhost:3000"
echo ""
echo -e "${YELLOW}Demo Accounts:${NC}"
echo "  Admin:  admin@example.com / admin123"
echo "  Trader: trader@example.com / trader123"
echo "  Viewer: viewer@example.com / viewer123"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop servers${NC}"

wait
