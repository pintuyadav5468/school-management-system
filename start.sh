#!/bin/bash
echo "Starting School Management System..."

# Start backend
cd backend && npm run dev &
BACKEND_PID=$!
echo "Backend started (PID $BACKEND_PID) on http://localhost:5000"

# Start frontend
cd ../frontend && npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID $FRONTEND_PID) on http://localhost:5173"

echo ""
echo "✅ Both servers running."
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
