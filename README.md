# Prescription Pantry — AI-Powered Clinical Meal Planner

A sophisticated health-tech application that bridges the gap between clinical nutrition and home cooking. Built for hackathons and health enthusiasts.

Prescription Pantry acts as your personal clinical dietitian and master chef. It transforms photos of your ingredients into personalized, medically-aligned recipe options tailored to your unique body, health conditions, and wellness goals.

## ✨ Key Features

- **Comprehensive Health Profiling:** Capture deep clinical context including age, activity level, cooking skill, specific health conditions (Diabetes, PCOS, Hypertension, etc.), and allergies.
- **Vision-Powered Ingredient Analysis:** Uses **Google Gemini 2.5 Flash** to "see" your ingredients through photos.
- **Selective Health Filtering:** Intelligently ignores ultra-processed "junk" foods in your photos, focusing only on whole-food ingredients that serve your health goals.
- **Clinical "Why" Breakdowns:** Every recipe includes a nutritional rationale explaining how it supports your immediate goals (e.g., "Anti-Inflammatory", "Low GI").
- **Adaptive Complexity:** Recipes are automatically scaled to your selected cooking skill level (Beginner to Advanced).
- **Modern Neo-Minimalist UI:** A premium, dark-themed, mobile-first experience built with vanilla technologies for maximum performance.

## 🛠️ Tech Stack

- **Backend:** Python 3.10+, FastAPI (Asynchronous, High-Performance)
- **Frontend:** Vanilla HTML5, CSS3 (Neo-minimalist design system), JS (Modern ES6+)
- **AI/ML:** Google Gemini API (`gemini-2.5-flash`) for Vision and Text generation
- **Containerization:** Docker-ready for GCP Cloud Run or similar platforms

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- A Google Gemini API Key (get one at [aistudio.google.com](https://aistudio.google.com/))

### Local Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd food_help
   ```

2. **Set up virtual environment:**
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Mac/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration:**
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. **Launch the application:**
   ```bash
   uvicorn main:app --reload
   ```
   Open `http://localhost:8000` in your browser.

## 🧪 Testing

The project includes a `pytest` suite for backend validation:
```bash
pytest test_main.py
```

## 📐 Project Structure

```text
├── main.py              # FastAPI Backend logic & AI Prompt Engineering
├── static/              # Frontend Assets
│   ├── index.html       # Responsive multi-step UI
│   ├── style.css        # Neo-minimalist design tokens & animations
│   └── app.js           # Client-side state & API orchestration
├── user_profile.json    # Local persistence for health profile
└── test_main.py         # Backend integration tests
```

## ⚖️ Judging & Compliance
- **Accessibility:** Semantic HTML with ARIA labels and high-contrast color tokens.
- **Performance:** Zero-dependency frontend (no heavy frameworks), optimized async backend.
- **Security:** Strict environment variable management for API secrets.
- **Architecture:** Clear separation of concerns between presentation and logic.
