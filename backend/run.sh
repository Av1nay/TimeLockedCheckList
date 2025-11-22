#!/bin/bash
# Start the backend API server

set -e

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Run ./setup.sh first"
    exit 1
fi

# Activate virtual environment
source venv/bin/activate

# Start the server
echo "🚀 Starting Locked Checklist Backend..."
echo "📚 API Documentation: http://localhost:8000/api/docs"
echo "🏥 Health Check: http://localhost:8000/health"
echo ""
echo "Press Ctrl+C to stop"
echo ""

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
