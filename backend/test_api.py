import requests

resp = requests.post("http://localhost:8000/api/v1/auth/login", data={"username": "CITIZEN_DEMO_0001", "password": "password123"})
token = resp.json()["access_token"]

resp2 = requests.get("http://localhost:8000/api/v1/parcels/geometry/all", headers={"Authorization": f"Bearer {token}"})
print(resp2.status_code)
data = resp2.json()
if 'features' in data:
    print(f"Features: {len(data['features'])}")
else:
    print(data)
