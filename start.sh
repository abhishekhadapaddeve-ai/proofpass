#!/bin/bash
echo "============================================"
echo "  ProofPass - Privacy-First Identity Platform"
echo "============================================"
echo ""

# Start backend
cd server
npm run dev &
BACKEND_PID=$!
echo "Backend started (PID $BACKEND_PID)"

# Wait for backend to be ready
sleep 3

# Start frontend
cd ../client
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID $FRONTEND_PID)"

echo ""
echo "============================================"
echo " Backend:  http://localhost:5000"
echo " Frontend: http://localhost:5173"
echo ""
echo " Demo accounts (password: Demo@ProofPass2024):"
echo "   Issuer:   issuer@proofpass.demo"
echo "   Holder:   holder@proofpass.demo"
echo "   Verifier: verifier@proofpass.demo"
echo "============================================"
echo ""
echo "Press Ctrl+C to stop all servers"

wait
