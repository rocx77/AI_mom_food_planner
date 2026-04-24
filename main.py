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
    return {"diet": "", "allergies": "", "goals": ""}

def save_profile(data):
    with open(PROFILE_FILE, "w") as f:
        json.dump(data, f, indent=4)

@app.get("/api/profile")
async def get_profile():
    return load_profile()

@app.post("/api/profile")
async def update_profile(diet: str = Form(""), allergies: str = Form(""), goals: str = Form("")):
    profile_data = {
        "diet": diet,
        "allergies": allergies,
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
        
        # We'll use gemini-2.5-flash as requested by the user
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
        
        Here is my profile:
        - Dietary Preference: {profile.get('diet', 'None specified')}
        - Allergies/Restrictions: {profile.get('allergies', 'None specified')}
        - Long-term Health Goals: {profile.get('goals', 'None specified')}
        
        My immediate goal for this meal is: {health_goal}
        
        Please act on the following constraints:
        1. Identify the ingredients in the photos. ONLY use the healthy whole-food ingredients you find. Actively ignore any ultra-processed junk food or items that violate my allergies/dietary preferences.
        2. You may suggest recipes that require a few extra common kitchen ingredients (like olive oil, basic spices, garlic, onion, etc.) if it drastically improves the recipe. If you do, list them separately as "Common Items Needed".
        3. Please provide EXACTLY 3 distinct recipe options, ranked from #1 to #3 based on how well they fit my health goals and dietary preferences.
        4. For each recipe, provide:
           - A catchy title
           - A brief clinical breakdown of WHY this recipe supports my health goal (e.g., "The Omega-3s in the salmon combined with...").
           - An ingredients list (distinguishing what I have vs. common items needed).
           - Step-by-step instructions.
           
        Format your response cleanly in Markdown. Do not include introductory filler text, just go straight into the recipes.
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
