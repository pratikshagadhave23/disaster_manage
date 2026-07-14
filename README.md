# DisasterWatch - Emergency Ops Center

DisasterWatch is a real-time disaster monitoring and AI prediction platform. It consists of a FastAPI backend and a React/Vite frontend.

## Prerequisites
Before running this project on a new PC, ensure you have the following installed:
1. **Python 3.10+** (for the backend)
2. **Node.js 18+** (for the frontend)
3. **Git** (optional, if you are cloning the repository)

---

## 1. Setting up the Backend

Open a terminal and navigate to the backend directory:
```powershell
cd backend
```

**Step A: Create and activate a virtual environment**
```powershell
# Create the virtual environment
python -m venv venv

# Activate it (Windows)
.\venv\Scripts\activate

# Activate it (Mac/Linux)
source venv/bin/activate
```

**Step B: Install dependencies**
```powershell
pip install -r requirements.txt
```

**Step C: Set up Environment Variables**
Ensure there is a `.env` file in the `backend/` folder containing your API keys:
```env
HUGGINGFACE_API_TOKEN=your_token_here
TAVILY_API_KEY=your_token_here
# Add any other required keys here
```

**Step D: Start the Backend Server**
```powershell
python -m uvicorn app.main:app --reload --port 8000
```
The backend API will now be running on `http://localhost:8000`.

---

## 2. Setting up the Frontend

Open a **new** terminal window and navigate to the frontend directory:
```powershell
cd frontend
```

**Step A: Install Node dependencies**
```powershell
npm install
```

**Step B: Start the Frontend Development Server**
```powershell
npm run dev
```

The frontend will start and give you a local URL (usually `http://localhost:5173/`). Open that URL in your web browser to access the DisasterWatch dashboard!
