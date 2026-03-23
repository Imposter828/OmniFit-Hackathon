import { useState, useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Dashboard = () => {
  const [currentWeight, setCurrentWeight] = useState('');
  const [calorieDeficit, setCalorieDeficit] = useState(500);
  const [predictedWeights, setPredictedWeights] = useState([]);
  const [showPrediction, setShowPrediction] = useState(false);

  const calculatePrediction = () => {
    if (!currentWeight || currentWeight <= 0) return;
    
    const weight = parseFloat(currentWeight);
    const dailyLoss = calorieDeficit / 7700;
    const weights = [];
    
    for (let i = 0; i <= 7; i++) {
      weights.push({
        day: i === 0 ? 'Today' : `Day ${i}`,
        weight: (weight - (dailyLoss * i)).toFixed(1)
      });
    }
    
    setPredictedWeights(weights);
    setShowPrediction(true);
  };

  const chartData = {
    labels: predictedWeights.map(p => p.day),
    datasets: [
      {
        label: 'Predicted Weight (kg)',
        data: predictedWeights.map(p => parseFloat(p.weight)),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#252525',
        titleColor: '#fff',
        bodyColor: '#94a3b8',
        borderColor: '#333',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context) => `${context.parsed.y} kg`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#94a3b8',
        },
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#94a3b8',
          callback: (value) => `${value} kg`,
        },
      },
    },
  };

  const currentDate = new Date();
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + i + 1);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-gray-400 mt-1">Track your fitness journey</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <span className="text-2xl">⚖️</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Current Weight</p>
              <p className="text-2xl font-bold">{currentWeight || '--'} <span className="text-lg text-gray-400">kg</span></p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <span className="text-2xl">📉</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Today's Date</p>
              <p className="text-2xl font-bold">{currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <span className="text-2xl">🔥</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Daily Deficit</p>
              <p className="text-2xl font-bold">{calorieDeficit} <span className="text-lg text-gray-400">kcal</span></p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <span className="text-2xl">📅</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm">7-Day Goal</p>
              <p className="text-2xl font-bold">
                {predictedWeights.length > 0 
                  ? `-${(calorieDeficit * 7 / 7700).toFixed(1)} kg`
                  : '--'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Weight Prediction Calculator</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Current Weight (kg)</label>
            <input
              type="number"
              value={currentWeight}
              onChange={(e) => setCurrentWeight(e.target.value)}
              placeholder="Enter weight"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Daily Calorie Deficit</label>
            <select
              value={calorieDeficit}
              onChange={(e) => setCalorieDeficit(parseInt(e.target.value))}
              className="input-field"
            >
              <option value={250}>250 kcal (Moderate)</option>
              <option value={500}>500 kcal (Standard)</option>
              <option value={750}>750 kcal (Aggressive)</option>
              <option value={1000}>1000 kcal (Extreme)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={calculatePrediction}
              disabled={!currentWeight}
              className="btn-primary w-full"
            >
              Calculate
            </button>
          </div>
        </div>

        {showPrediction && predictedWeights.length > 0 && (
          <div className="space-y-4 fade-in">
            <div className="h-64">
              <Line data={chartData} options={chartOptions} />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              {predictedWeights.slice(1).map((day, index) => (
                <div key={index} className="text-center p-3 bg-[#1a1a1a] rounded-lg">
                  <p className="text-gray-400 text-sm">{day.day}</p>
                  <p className="text-lg font-semibold text-emerald-400">{day.weight} kg</p>
                  <p className="text-xs text-gray-500">
                    {index === 0 ? 'Tomorrow' : `${index + 1} days`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">How Weight Prediction Works</h3>
        <div className="text-sm text-gray-400 space-y-3">
          <p>
            The prediction is based on the principle that approximately <span className="text-emerald-400">7,700 kcal</span> equals 
            <span className="text-emerald-400"> 1 kg</span> of fat loss.
          </p>
          <p>
            <strong>Formula:</strong> <code className="bg-[#1a1a1a] px-2 py-1 rounded text-emerald-400">
              predicted_weight = current_weight - (calorie_deficit × 7 / 7700)
            </code>
          </p>
          <p className="text-xs text-gray-500">
            * This is an estimate. Actual results may vary based on individual metabolism, activity level, and other factors.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card flex items-center gap-4">
          <div className="text-3xl">🏃</div>
          <div>
            <p className="font-semibold">Stay Active</p>
            <p className="text-sm text-gray-400">Combine with exercise for better results</p>
          </div>
        </div>
        
        <div className="card flex items-center gap-4">
          <div className="text-3xl">💧</div>
          <div>
            <p className="font-semibold">Stay Hydrated</p>
            <p className="text-sm text-gray-400">Drink 2-3L water daily</p>
          </div>
        </div>
        
        <div className="card flex items-center gap-4">
          <div className="text-3xl">😴</div>
          <div>
            <p className="font-semibold">Get Sleep</p>
            <p className="text-sm text-gray-400">Aim for 7-9 hours per night</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;