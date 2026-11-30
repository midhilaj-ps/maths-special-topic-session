"""
SIMMATHS - Online Maths Training by EEYES
Backend Automation Engine & 15-Minute Google Meet Dispatcher Daemon
Helpline: 8590987327 | Email: simmathskerala@gmail.com
Corporate Entity: EEYES EXPORTS AND IMPORTS LLP
"""

import http.server
import socketserver
import json
import os
import sys
import time
import threading
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

PORT = 8080
DATA_FILE = os.path.join(BASE_DIR, "portal-data.json")

def load_data():
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"[ERROR] Could not load {DATA_FILE}: {e}")
    return None

def save_data(data):
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print(f"[ERROR] Could not save {DATA_FILE}: {e}")

def run_15min_dispatcher_job():
    data = load_data()
    if not data:
        return

    now = datetime.now()
    now_str = now.strftime("%Y-%m-%d")
    time_str = now.strftime("Today @ %I:%M %p")
    updated = False

    for st in data.get("students", []):
        valid_until_str = st.get("validUntil")
        if valid_until_str:
            try:
                valid_date = datetime.strptime(valid_until_str, "%Y-%m-%d")
                if valid_date.date() < now.date() and st.get("status") != "SUSPENDED":
                    st["status"] = "SUSPENDED"
                    updated = True
                    if "dispatchLogs" not in data:
                        data["dispatchLogs"] = []
                    data["dispatchLogs"].insert(0, {
                        "id": f"LOG-AUTO-{int(time.time())}",
                        "timestamp": time_str,
                        "batchId": st.get("batchId"),
                        "studentName": st.get("name"),
                        "studentId": st.get("id"),
                        "type": "ACCESS_RESTRICTED",
                        "channel": "SYSTEM_CRON",
                        "meetUrl": "BLOCKED",
                        "details": f"Monthly tuition fee expired on {valid_until_str}. Student access suspended from live sessions.",
                        "status": "WARNING"
                    })
                    print(f"[SUSPENSION] Student {st.get('name')} ({st.get('id')}) suspended due to expired fee.")
            except Exception as e:
                pass

    if updated:
        save_data(data)

def background_cron_loop():
    print("[CRON] SIMMATHS 15-Minute Link Scanner & Fee Watchdog started.")
    while True:
        try:
            run_15min_dispatcher_job()
        except Exception as e:
            print(f"[CRON ERROR] {e}")
        time.sleep(60)

class ThreadedTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True

class SimmathsRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self):
        if self.path == "/api/status":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            data = load_data() or {}
            response_payload = {
                "serverTime": datetime.now().isoformat(),
                "service": "SIMMATHS Google Meet Dispatcher Engine",
                "activeBatches": len(data.get("batches", [])),
                "totalStudents": len(data.get("students", [])),
                "status": "ONLINE"
            }
            self.wfile.write(json.dumps(response_payload).encode("utf-8"))
            return
        elif self.path == "/api/data":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            data = load_data() or {}
            self.wfile.write(json.dumps(data).encode("utf-8"))
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/trigger-dispatcher":
            run_15min_dispatcher_job()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "15-minute dispatch scan completed."}).encode("utf-8"))
            return
        super().do_POST()

if __name__ == "__main__":
    cron_thread = threading.Thread(target=background_cron_loop, daemon=True)
    cron_thread.start()

    with ThreadedTCPServer(("", PORT), SimmathsRequestHandler) as httpd:
        print(f"============================================================")
        print(f"SIMMATHS Learning & Fee Engine running on http://localhost:{PORT}/")
        print(f"Directory: {BASE_DIR}")
        print(f"Portal: http://localhost:{PORT}/portal.html")
        print(f"Main Site: http://localhost:{PORT}/index.html")
        print(f"============================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
