# Prescription Pantry (AI Mom Food Planner)

A hackathon project addressing the **Food and Health** theme.

This application acts as a personal clinical dietitian and chef. Users can set up their dietary profile, upload a picture of ingredients they have on hand, and select a targeted health goal. The app uses the **Google Gemini 2.5 Flash** vision model to selectively filter out unhealthy ingredients from the image and generate a highly targeted, medically-aligned recipe that fits the user's profile.

## Features
- **Personalized Health Profile:** Stores user diet preferences and allergies.
- **Computer Vision ingredient recognition:** Identifies ingredients directly from photos.
- **Selective Health Filtering:** Ignores junk food found in photos and only selects whole-food ingredients.
- **Clinical Alignment:** Explains *why* the generated recipe is good for the selected health goal (e.g. Diabetic-Friendly, Gut Repair).
- **Flexibility:** Suggests additional common pantry staples to elevate the recipe.

## Tech Stack
- **Backend:** Python, FastAPI
- **Frontend:** Vanilla HTML/CSS/JS (Accessible, Responsive, Premium UI)
- **AI/ML:** Google Gemini API (`gemini-2.5-flash`)
- **Deployment:** Docker, GCP Cloud Run

## Setup Locally

1. Clone the repository.
2. Create a virtual environment: `python -m venv venv`
3. Activate the environment: `.\venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. Install dependencies: `pip install -r requirements.txt`
5. Add your `.env` file with `GEMINI_API_KEY=your_key_here`
6. Run the server: `uvicorn main:app --reload`

## Testing
Run the pytest suite:
```bash
pytest test_main.py
```

## Judging Criteria Addressed
- **Code Quality:** Modular FastAPI structure, separation of concerns.
- **Security:** `.env` secret management, validated API inputs.
- **Efficiency:** Async routing, minimal frontend payload (no heavy frameworks).
- **Testing:** `pytest` suite included.
- **Accessibility:** Semantic HTML, ARIA labels, contrast-compliant CSS.
- **Google Services:** Built heavily on the Gemini API, designed for GCP.
