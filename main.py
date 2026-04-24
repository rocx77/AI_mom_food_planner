import os
import json
from typing import List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

# Configure Gemini API
API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    print("Warning: GEMINI_API_KEY not found in environment variables.")
else:
    genai.configure(api_key=API_KEY)

app = FastAPI(title="Prescription Pantry")

# Enable CORS for local testing if needed
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PROFILE_FILE = "user_profile.json"

def load_profile():
    if os.path.exists(PROFILE_FILE):
        with open(PROFILE_FILE, "r") as f:
            return json.load(f)
    return {"name": "", "age_range": "", "activity_level": "", "cooking_skill": "",
            "diet": "", "allergies": "", "conditions": "", "goals": ""}

def save_profile(data):
    with open(PROFILE_FILE, "w") as f:
        json.dump(data, f, indent=4)

@app.get("/api/profile")
async def get_profile():
    return load_profile()

@app.post("/api/profile")
async def update_profile(
    name: str = Form(""),
    age_range: str = Form(""),
    activity_level: str = Form(""),
    cooking_skill: str = Form(""),
    diet: str = Form(""),
    allergies: str = Form(""),
    conditions: str = Form(""),
    goals: str = Form("")
):
    profile_data = {
        "name": name,
        "age_range": age_range,
        "activity_level": activity_level,
        "cooking_skill": cooking_skill,
        "diet": diet,
        "allergies": allergies,
        "conditions": conditions,
        "goals": goals
    }
    save_profile(profile_data)
    return {"status": "success", "message": "Profile updated successfully"}

@app.post("/api/generate")
async def generate_recipes(
    images: List[UploadFile] = File(...),
    health_goal: str = Form(...)
):
    try:
        profile = load_profile()
        
        # Use gemini-2.5-flash as requested
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Prepare parts for the prompt
        prompt_parts = []
        
        # Convert uploaded files to format required by Gemini
        for image in images:
            contents = await image.read()
            prompt_parts.append({
                "mime_type": image.content_type,
                "data": contents
            })
            
        prompt_text = f"""
        You are a clinical dietitian and a master chef. I have provided image(s) of ingredients I currently have.
        
        Here is my complete health profile:
        - Name: {profile.get('name', 'User')}
        - Age Range: {profile.get('age_range', 'Not specified')}
        - Activity Level: {profile.get('activity_level', 'Not specified')}
        - Cooking Skill: {profile.get('cooking_skill', 'Not specified')}
        - Dietary Preference: {profile.get('diet', 'No restriction')}
        - Allergies/Intolerances: {profile.get('allergies', 'None')}
        - Existing Health Conditions: {profile.get('conditions', 'None')}
        - Long-term Wellness Goal: {profile.get('goals', 'General Wellness')}
        
        My immediate goal for THIS meal is: **{health_goal}**
        
        Please act on the following constraints:
        1. Identify the ingredients in the photos. ONLY use the healthy whole-food ingredients you find. Actively IGNORE any ultra-processed junk food or items that violate my allergies/dietary preferences.
        2. You may suggest recipes that require a few extra common kitchen ingredients (like olive oil, basic spices, garlic, onion, salt, pepper, etc.) if it drastically improves the recipe. If you do, list them separately as "🛒 Common Items You May Need".
        3. Adjust the recipe complexity to match my cooking skill level ({profile.get('cooking_skill', 'Intermediate')}).
        4. Factor in my age range and activity level when estimating portion sizes and caloric density.
        5. Please provide EXACTLY 3 distinct recipe options, ranked from #1 (best fit) to #3 based on alignment with my health profile, conditions, and dietary preferences.
        6. For each recipe, provide:
           - A catchy title with a health-relevance emoji
           - A "Why This Is Good For You" clinical breakdown explaining WHY this recipe supports my immediate goal and existing conditions
           - Ingredients list (clearly separating "From Your Photo" vs. "Common Items Needed")
           - Step-by-step cooking instructions
           - Approximate prep time and cooking time
           
        Format your response cleanly in Markdown. Do not include introductory filler text. Go straight into Recipe #1.
        """
        
        prompt_parts.append(prompt_text)
        
        # Generate content
        response = model.generate_content(prompt_parts)
        
        return {"markdown": response.text}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount static files for the frontend
app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
