# AI Fitness Coach

A complete AI-powered fitness web application with pose detection, diet planning, and food analysis.

## Features

- **Live Pose Detection**: AI-powered squat counter using MediaPipe
- **AI Diet Generator**: Personalized meal plans using OpenAI GPT-4o
- **Food Scanner**: Photo-to-macro analysis using computer vision
- **Dashboard**: Weight prediction calculator based on calorie deficit
- **Voice Feedback**: Real-time audio feedback during workouts

## Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS
- MediaPipe Pose
- Chart.js
- Axios

### Backend
- Flask (Python)
- OpenAI API (GPT-4o)

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.8+
- OpenAI API Key

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment (optional but recommended):
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure your OpenAI API key:
```bash
# Edit .env file and replace with your key
OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the backend server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

---

## Usage

### Running the Application

1. **Start Backend**: 
   ```bash
   cd backend && python app.py
   ```

2. **Start Frontend** (in a new terminal):
   ```bash
   cd frontend && npm run dev
   ```

3. Open `http://localhost:5173` in your browser

### Features Guide

1. **Dashboard**: Enter your weight and calorie deficit to see 7-day weight predictions
2. **Workout**: Click "Start Workout" to begin squat detection. Allow camera access when prompted
3. **Diet Plan**: Enter your weight and goal to generate an AI-powered meal plan
4. **Food Scan**: Upload a photo of your food to estimate calories and macros

---

## Project Structure

```
AI-Fitness-Coach/
├── backend/
│   ├── app.py              # Flask API endpoints
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx      # Weight prediction
│   │   │   ├── Diet.jsx           # AI diet generator
│   │   │   ├── FoodScanner.jsx    # Food image analysis
│   │   │   └── PoseDetector.jsx   # Live pose detection
│   │   ├── App.jsx        # Main app component
│   │   ├── main.jsx       # Entry point
│   │   └── index.css     # Tailwind styles
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── SPEC.md                # Technical specification
└── README.md              # This file
```

---

## API Endpoints

### POST /diet
Generate AI-powered diet plan

**Request:**
```json
{
  "weight": 70,
  "goal": "fat loss"
}
```

**Response:**
```json
{
  "success": true,
  "plan": {
    "breakfast": { "name": "...", "calories": 400, "protein": 25, "carbs": 40, "fat": 15, "foods": ["..."] },
    "lunch": { ... },
    "snacks": { ... },
    "dinner": { ... }
  }
}
```

### POST /analyze-food
Analyze food image for calories and macros

**Request:**
```json
{
  "image": "base64_encoded_image"
}
```

**Response:**
```json
{
  "success": true,
  "foods": [
    { "name": "Grilled Chicken Breast", "calories": 165, "protein": 31, "carbs": 0, "fat": 3.6 }
  ]
}
```

---

## Troubleshooting

### Camera Access Denied
- Make sure you're using HTTPS or localhost
- Check browser permissions for camera access
- Try a different browser (Chrome recommended)

### API Errors
- Verify your OpenAI API key is set in `.env`
- Check you have credits available in your OpenAI account

### Port Already in Use
- Backend default port: 5000
- Frontend default port: 5173

---

## License

MIT License - Created as a Hackathon Project