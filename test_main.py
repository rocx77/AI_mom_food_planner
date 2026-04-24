import pytest
from fastapi.testclient import TestClient
from main import app, PROFILE_FILE
import os
import json

client = TestClient(app)

def teardown_module(module):
    if os.path.exists(PROFILE_FILE):
        os.remove(PROFILE_FILE)

def test_get_profile_initial():
    response = client.get("/api/profile")
    assert response.status_code == 200
    data = response.json()
    assert "diet" in data
    assert "allergies" in data

def test_update_profile():
    response = client.post(
        "/api/profile",
        data={"diet": "Vegan", "allergies": "Nuts", "goals": "Weight Loss"}
    )
    assert response.status_code == 200
    assert response.json()["status"] == "success"
    
    # Verify it was saved
    with open(PROFILE_FILE, "r") as f:
        data = json.load(f)
        assert data["diet"] == "Vegan"
        assert data["allergies"] == "Nuts"

def test_generate_missing_file():
    # Test generation without a file
    response = client.post("/api/generate", data={"health_goal": "Energy"})
    assert response.status_code == 422 # Unprocessable entity (missing field)
