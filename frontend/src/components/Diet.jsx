import { useState } from 'react';
import axios from 'axios';

const Diet = () => {
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('fat loss');
  const [dietPlan, setDietPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateDiet = async () => {
    if (!weight || weight <= 0) {
      setError('Please enter a valid weight');
      return;
    }

    setLoading(true);
    setError(null);
    setDietPlan(null);

    try {
      const response = await axios.post('/api/diet', {
        weight: parseFloat(weight),
        goal: goal
      });

      if (response.data.success) {
        setDietPlan(response.data.plan);
      } else {
        setError(response.data.error || 'Failed to generate diet plan');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const getTotalMacros = () => {
    if (!dietPlan) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    
    const meals = Object.values(dietPlan);
    return meals.reduce((acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      carbs: acc.carbs + (meal.carbs || 0),
      fat: acc.fat + (meal.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const totalMacros = getTotalMacros();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">AI Diet Generator</h2>
        <p className="text-gray-400 mt-1">Get personalized meal plans powered by AI</p>
      </div>

      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Weight (kg)</label>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Enter weight"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="input-field"
            >
              <option value="fat loss">Fat Loss</option>
              <option value="muscle gain">Muscle Gain</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={generateDiet}
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </span>
              ) : (
                'Generate Plan'
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="card bg-red-500/10 border border-red-500/30">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {dietPlan && (
        <div className="space-y-4 fade-in">
          <div className="card bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-gray-400 text-sm">Total Calories</p>
                <p className="text-2xl font-bold text-emerald-400">{totalMacros.calories}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Protein</p>
                <p className="text-2xl font-bold text-cyan-400">{totalMacros.protein}g</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Carbs</p>
                <p className="text-2xl font-bold text-yellow-400">{totalMacros.carbs}g</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Fat</p>
                <p className="text-2xl font-bold text-red-400">{totalMacros.fat}g</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(dietPlan).map(([mealType, meal], index) => (
              <div 
                key={mealType} 
                className="card fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    {mealType === 'breakfast' && '🍳'}
                    {mealType === 'lunch' && '🥗'}
                    {mealType === 'snacks' && '🍎'}
                    {mealType === 'dinner' && '🍽️'}
                  </div>
                  <div>
                    <h3 className="font-semibold capitalize">{mealType}</h3>
                    <p className="text-sm text-gray-400">{meal.calories} kcal</p>
                  </div>
                </div>
                
                <h4 className="font-medium text-emerald-400 mb-2">{meal.name}</h4>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {meal.foods?.map((food, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-1 text-xs bg-[#1a1a1a] rounded-full text-gray-300"
                    >
                      {food}
                    </span>
                  ))}
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <p className="text-gray-500">Protein</p>
                    <p className="font-medium">{meal.protein}g</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">Carbs</p>
                    <p className="font-medium">{meal.carbs}g</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500">Fat</p>
                    <p className="font-medium">{meal.fat}g</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!dietPlan && !loading && !error && (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🥗</div>
          <h3 className="text-xl font-semibold mb-2">No Diet Plan Yet</h3>
          <p className="text-gray-400">Enter your weight and goal to get a personalized meal plan</p>
        </div>
      )}
    </div>
  );
};

export default Diet;