import urllib.request
import urllib.parse
import json

def test_login_flow():
    # 1. Login
    url = "http://localhost:8000/api/user_auth/login/"
    data = json.dumps({
        "email": "admin@example.com",
        "password": "adminpassword123"
    }).encode('utf-8')
    
    req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode())
            print("Login Response Keys:", res_data.keys())
            if 'tokens' in res_data:
                token = res_data['tokens']['access']
                print("Got access token:", token[:15] + "...")
            else:
                print("No tokens in response!")
                return
    except Exception as e:
        print("Login failed:", str(e))
        return

    # 2. Test Me endpoint
    me_url = "http://localhost:8000/api/user_auth/me/"
    req_me = urllib.request.Request(me_url, headers={'Authorization': f'Bearer {token}'})
    try:
        with urllib.request.urlopen(req_me) as response:
            print("Me Response:", response.read().decode())
    except urllib.error.HTTPError as e:
        print("Me endpoint failed:", e.code, e.read().decode())
        
    # 3. Test Jobs endpoint
    jobs_url = "http://localhost:8000/api/job_listings/"
    req_jobs = urllib.request.Request(jobs_url, headers={'Authorization': f'Bearer {token}'})
    try:
        with urllib.request.urlopen(req_jobs) as response:
            print("Jobs Response:", len(response.read().decode()), "bytes")
    except urllib.error.HTTPError as e:
        print("Jobs endpoint failed:", e.code, e.read().decode())

test_login_flow()
