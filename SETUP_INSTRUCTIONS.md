# DisasterWatch - Setup & Run Instructions

To run this project on a new device, you will need **Python 3.10+** and **Node.js 18+** installed on that machine.

## 1. Transfer the Files
Copy the entire `disaster_manage` folder to your new device. 
*⚠️ Important:* Make sure hidden files are copied! The backend relies on a hidden `.env` file located at `backend/.env` which contains all the API keys (HuggingFace, Tavily, etc.).

---

## 2. Start the Backend (Terminal 1)

Open your terminal or command prompt, navigate to the `disaster_manage` folder, and run the following commands sequentially:

**Step 2.1:** Create a virtual environment
```bash
cd backend
python -m venv venv
```

**Step 2.2:** Activate the virtual environment
* **On Windows:**
  ```bash
  venv\Scripts\activate
  ```
* **On Mac/Linux:**
  ```bash
  source venv/bin/activate
  ```

**Step 2.3:** Install Python dependencies
```bash
pip install -r requirements.txt
```

**Step 2.4:** Run the FastAPI Server
```bash
uvicorn app.main:app --reload --port 8000
```
*The backend is now running at `http://localhost:8000`.*

---

## 3. Start the Frontend (Terminal 2)

Open a **new** terminal window, navigate to the `disaster_manage` folder, and run:

**Step 3.1:** Install Node dependencies
```bash
cd frontend
npm install
```

**Step 3.2:** Run the React/Vite Server
```bash
npm run dev
```

*The frontend is now running at `http://localhost:5173`. Open this URL in your browser to view the application.*
