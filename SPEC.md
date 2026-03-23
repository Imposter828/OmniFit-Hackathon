# AI Fitness Coach - Technical Specification

## Project Overview
- **Name**: AI Fitness Coach
- **Type**: Full-stack Web Application (SPA)
- **Core Functionality**: AI-powered fitness tracking with pose detection, diet planning, and food analysis
- **Target Users**: Fitness enthusiasts seeking AI-assisted workout and nutrition guidance

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Flask (Python)
- **AI**: OpenAI GPT-4o
- **Pose Detection**: MediaPipe (client-side)
- **State**: React Hooks
- **HTTP**: Axios
- **Charts**: Chart.js

## UI/UX Specification

### Color Palette
- **Background Primary**: `#0f0f0f` (near black)
- **Background Secondary**: `#1a1a1a` (dark gray)
- **Background Card**: `#252525` (elevated dark)
- **Accent Primary**: `#10b981` (emerald green)
- **Accent Secondary**: `#06b6d4` (cyan)
- **Accent Gradient**: `linear-gradient(135deg, #10b981, #06b6d4)`
- **Text Primary**: `#ffffff`
- **Text Secondary**: `#94a3b8`
- **Success**: `#22c55e`
- **Warning**: `#f59e0b`
- **Error**: `#ef4444`

### Typography
- **Font Family**: Inter (Google Fonts), system-ui fallback
- **Heading 1**: 32px, font-weight 700
- **Heading 2**: 24px, font-weight 600
- **Heading 3**: 18px, font-weight 600
- **Body**: 16px, font-weight 400
- **Small**: 14px, font-weight 400

### Layout Structure
- **Desktop**: Fixed sidebar (280px) + main content
- **Mobile**: Bottom navigation bar
- **Sidebar Items**: Icon + label, highlight on active
- **Cards**: Rounded-xl (12px), subtle shadow, dark bg

### Responsive Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Component States
- **Buttons**: Default, hover (scale 1.02), active (scale 0.98), disabled (opacity 0.5)
- **Inputs**: Default (border-gray-700), focus (border-emerald-500), error (border-red-500)
- **Loading**: Pulsing skeleton or spinner

---

## Feature Specification

### 1. Live Pose Detection (Main Feature)

**Component**: `PoseDetector.jsx`

**Functionality**:
- Initialize MediaPipe Pose
- Access webcam via getUserMedia
- Detect squats using knee angle calculation
- Count reps on angle threshold (down < 90°, up > 160°)
- Real-time feedback display

**Knee Angle Calculation**:
- Use landmarks: hip, knee, ankle
- Calculate angle between vectors hip-knee and knee-ankle

**Rep Counter Logic**:
- State: `standing` | `down` | `counted`
- Transition: standing → down (angle < 90°) → counted → standing (angle > 160°)
- Increment counter only on complete rep

**Feedback Messages**:
- "Go lower" - when angle > 90° during down phase
- "Good rep!" - when rep counted
- "Stand up" - when in down phase too long

**UI Elements**:
- Video container (16:9 aspect ratio)
- Rep counter display (large number)
- Feedback text (animated)
- Start/Stop button

### 2. AI Diet Generator

**Component**: `Diet.jsx`

**Input Fields**:
- Weight (number input, kg)
- Goal (select: "fat loss", "muscle gain")

**API Integration**:
- POST /diet with {weight, goal}
- Receive structured diet plan from OpenAI

**Output Display**:
- Meal cards: Breakfast, Lunch, Snacks, Dinner
- Each card: meal name, calories, macros, foods

### 3. Food Image → Calories

**Component**: `FoodScanner.jsx`

**Upload Flow**:
- Drag & drop zone or click to upload
- Preview uploaded image
- Convert to base64
- Send to backend

**API Integration**:
- POST /analyze-food with {image: base64}
- Receive JSON with food analysis

**Output Display**:
- Results cards for each detected item
- Show: name, calories, protein, carbs, fat

### 4. Dashboard

**Component**: `Dashboard.jsx`

**Display Elements**:
- Current weight input/summary
- 7-day weight prediction chart
- Calorie deficit calculator

**Prediction Formula**:
```
predicted_weight = current_weight - (calorie_deficit * 7 / 7700)
```
(7700 kcal ≈ 1kg fat)

**Chart**:
- Line chart showing current + predicted
- X-axis: Days
- Y-axis: Weight (kg)

---

## Backend Specification

### Endpoints

#### POST /diet
```
Input: { "weight": 70, "goal": "fat loss" }
Output: { "plan": { "breakfast": {...}, "lunch": {...}, ... } }
```

#### POST /analyze-food
```
Input: { "image": "base64_string" }
Output: { "foods": [{ "name": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }] }
```

### Environment Variables
- `OPENAI_API_KEY`: Your OpenAI API key

### Dependencies
- flask
- flask-cors
- openai
- python-dotenv

---

## Acceptance Criteria

### Core Functionality
- [ ] Webcam access works with permission prompt
- [ ] Pose detection runs smoothly (>20 FPS)
- [ ] Squat counter accurately counts reps
- [ ] Diet generator returns structured plan
- [ ] Food scanner analyzes images correctly
- [ ] Dashboard shows predictions

### UI/UX
- [ ] Dark theme applied consistently
- [ ] Sidebar navigation works
- [ ] All components responsive
- [ ] Loading states displayed
- [ ] Error states handled gracefully

### Performance
- [ ] App loads in < 3 seconds
- [ ] No memory leaks in pose detection
- [ ] API calls complete in < 10 seconds