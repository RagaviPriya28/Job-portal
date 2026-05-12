import urllib.request
import urllib.parse
import json

def test_login_and_apps():
    url = "http://localhost:8000/api/user_auth/login/"
    data = json.dumps({
        "email": "admin@example.com",
        "password": "adminpassword123"
    }).encode('utf-8')
    
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode())
            token = res_data['tokens']['access']
    except Exception as e:
        print("Login failed:", str(e))
        return

    # Test Apps endpoint
    apps_url = "http://localhost:8000/api/job_applications/"
    req_apps = urllib.request.Request(apps_url, headers={'Authorization': f'Bearer {token}'})
    try:
        with urllib.request.urlopen(req_apps) as response:
            print("Apps Response:", len(response.read().decode()), "bytes")
    except urllib.error.HTTPError as e:
        print("Apps endpoint failed:", e.code, e.read().decode())

test_login_and_apps()
