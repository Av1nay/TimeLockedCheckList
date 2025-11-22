#!/bin/bash
# Backend setup script

set -e

echo "🔧 Setting up Locked Checklist Backend..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    exit 1
fi

echo "✅ Python found: $(python3 --version)"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
else
    echo "✅ Virtual environment already exists"
fi

# Activate virtual environment
echo "🚀 Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt

# Initialize database
echo "🗄️  Initializing database..."
python -c "from app.db.init_db import init_db; init_db()"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Edit .env file with your configuration!"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "📚 Next steps:"
echo "  1. Edit .env file with your configuration (database URL, API keys, etc.)"
echo "  2. Run the backend: python -m uvicorn app.main:app --reload"
echo "  3. API docs will be available at: http://localhost:8000/api/docs"
echo ""
