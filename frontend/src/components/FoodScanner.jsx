import { useState, useRef } from 'react';
import axios from 'axios';

const FoodScanner = () => {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const processFile = (file) => {
    setImagePreview(URL.createObjectURL(file));
    setResults(null);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1];
      setImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const analyzeFood = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/analyze-food', {
        image: image
      });

      if (response.data.success) {
        setResults(response.data.foods);
      } else {
        setError(response.data.error || 'Failed to analyze food');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const getTotalMacros = () => {
    if (!results) return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    
    return results.reduce((acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein || 0),
      carbs: acc.carbs + (item.carbs || 0),
      fat: acc.fat + (item.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const totalMacros = getTotalMacros();

  const clearAll = () => {
    setImage(null);
    setImagePreview(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Food Scanner</h2>
        <p className="text-gray-400 mt-1">AI-powered calorie and macro analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-emerald-500 transition-colors"
          >
            {imagePreview ? (
              <img 
                src={imagePreview} 
                alt="Preview" 
                className="max-h-64 mx-auto rounded-lg"
              />
            ) : (
              <div className="py-8">
                <div className="text-5xl mb-4">📸</div>
                <p className="text-lg font-medium mb-2">Drop image here</p>
                <p className="text-gray-400 text-sm">or click to browse</p>
              </div>
            )}
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex gap-3">
            <button
              onClick={analyzeFood}
              disabled={!image || loading}
              className="btn-primary flex-1"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Analyzing...
                </span>
              ) : (
                'Analyze Food'
              )}
            </button>
            {image && (
              <button
                onClick={clearAll}
                className="px-6 py-3 bg-[#1a1a1a] rounded-lg font-medium hover:bg-[#252525] transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {error && (
            <div className="card bg-red-500/10 border border-red-500/30">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {results && results.length > 0 && (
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

              <div className="space-y-3">
                {results.map((food, index) => (
                  <div 
                    key={index}
                    className="card fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-lg">{food.name}</h3>
                      <span className="text-emerald-400 font-bold">{food.calories} kcal</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center mx-auto mb-1">
                          <span className="text-cyan-400">P</span>
                        </div>
                        <p className="text-sm font-medium">{food.protein}g</p>
                        <p className="text-xs text-gray-500">Protein</p>
                      </div>
                      <div className="text-center">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-1">
                          <span className="text-yellow-400">C</span>
                        </div>
                        <p className="text-sm font-medium">{food.carbs}g</p>
                        <p className="text-xs text-gray-500">Carbs</p>
                      </div>
                      <div className="text-center">
                        <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-1">
                          <span className="text-red-400">F</span>
                        </div>
                        <p className="text-sm font-medium">{food.fat}g</p>
                        <p className="text-xs text-gray-500">Fat</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!results && !loading && !error && (
            <div className="card text-center py-12">
              <div className="text-6xl mb-4">🍎</div>
              <h3 className="text-xl font-semibold mb-2">No Analysis Yet</h3>
              <p className="text-gray-400">Upload a photo of your food to get calorie estimates</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Tips for better results</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">1</span>
            </div>
            <p>Use good lighting for clear photos</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">2</span>
            </div>
            <p>Show the full portion in frame</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 font-bold">3</span>
            </div>
            <p> Include container or plate for scale</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodScanner;