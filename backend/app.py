import os
import base64
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def calculate_angle(a, b, c):
    """Calculate angle between three points (in degrees)"""
    import math
    a = list(a)
    b = list(b)
    c = list(c)
    ang = math.degrees(
        math.atan2(c[1]-b[1], c[0]-b[0]) - math.atan2(a[1]-b[1], a[0]-b[0])
    )
    ang = abs(ang)
    if ang > 180:
        ang = 360 - ang
    return ang

@app.route('/diet', methods=['POST'])
def generate_diet():
    """Generate AI-powered diet plan based on weight and goal"""
    try:
        data = request.json
        weight = data.get('weight', 70)
        goal = data.get('goal', 'fat loss')

        prompt = f"""Create a detailed 1-day meal plan for someone who weighs {weight}kg and wants to {goal}.

Provide the response as a JSON object with this exact structure:
{{
  "breakfast": {{"name": "Meal name", "calories": number, "protein": number, "carbs": number, "fat": number, "foods": ["food1", "food2"]}},
  "lunch": {{"name": "Meal name", "calories": number, "protein": number, "carbs": number, "fat": number, "foods": ["food1", "food2"]}},
  "snacks": {{"name": "Meal name", "calories": number, "protein": number, "carbs": number, "fat": number, "foods": ["food1", "food2"]}},
  "dinner": {{"name": "Meal name", "calories": number, "protein": number, "carbs": number, "fat": number, "foods": ["food1", "food2"]}}
}}

Make it practical and realistic. Total daily calories should be appropriate for {goal}.
Just return the JSON, no explanations."""

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )

        content = response.choices[0].message.content
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        
        diet_plan = json.loads(content.strip())
        
        return jsonify({"plan": diet_plan, "success": True})
    
    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500

@app.route('/analyze-food', methods=['POST'])
def analyze_food():
    """Analyze food image and estimate calories/macros"""
    try:
        data = request.json
        image_base64 = data.get('image', '')

        if not image_base64:
            return jsonify({"error": "No image provided", "success": False}), 400

        prompt = """Analyze this food image and estimate nutritional information for each food item visible.

Provide the response as a JSON array with this exact structure:
[{{"name": "Food name", "calories": number, "protein": number, "carbs": number, "fat": number}}]

Estimate realistically based on portions shown. Return an array even if only one item.
Just return the JSON array, no explanations."""

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"}}
                    ]
                }
            ],
            temperature=0.7
        )

        content = response.choices[0].message.content
        content = content.strip()
        
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        
        foods = json.loads(content.strip())
        
        return jsonify({"foods": foods, "success": True})
    
    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)