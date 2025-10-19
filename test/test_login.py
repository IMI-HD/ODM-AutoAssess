import requests
import json

# Test the login endpoint with invalid credentials
url = "http://localhost:5000/auth/login"
data = {"username": "nonexistent", "password": "wrongpass"}
headers = {"Content-Type": "application/json"}

try:
    response = requests.post(url, json=data, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
