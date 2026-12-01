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
import re
import sys
import time
import threading
import urllib.parse
from collections import defaultdict, deque
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

PORT = 8080
DATA_FILE = os.path.join(BASE_DIR, "portal-data.json")
AUDIT_LOG_FILE = os.path.join(BASE_DIR, "security-audit.log")
MAX_POST_BYTES = 1024 * 1024  # 1 MB ceiling against payload flood

# Internal backend/config files that must never be downloadable over HTTP
BLOCKED_FILES = {
    "server.py",
    "render.yaml",
    "google-apps-script-backend.js",
    "security-audit.log",
    ".env",
    ".htaccess",
}

ALLOWED_ORIGINS = {
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "https://maths-special-topic-session.onrender.com",
}

# WAF Intrusion Prevention Signatures (Path Traversal, XSS, SQLi, Command Injection, Scanner Probes)
WAF_SIGNATURES = [
    ("PATH_TRAVERSAL", re.compile(r"(\.\.[\\/]|%2e%2e|/etc/passwd|win\.ini|boot\.ini)", re.I)),
    ("XSS_INJECTION", re.compile(r"(<script\b|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=|document\.cookie)", re.I)),
    ("SQL_INJECTION", re.compile(r"(union\s+(?:all\s+)?select|;\s*(?:drop|delete|truncate|alter)\s+|'\s*or\s+['\"]?\d+['\"]?\s*=\s*['\"]?\d+)", re.I)),
    ("CMD_OR_SSTI", re.compile(r"(\$\{[^}]+\}|\{\{[^}]+\}\}|;\s*(?:cat|ls|whoami|curl|wget|powershell|cmd\.exe)\b)", re.I)),
    ("SCANNER_PROBE", re.compile(r"(wp-admin|wp-login|phpmyadmin|xmlrpc\.php|/\.git|/\.env)", re.I)),
]


class WAFRateLimiter:
    """Thread-safe sliding-window per-IP rate limiter with temporary auto-ban."""

    def __init__(self, max_req=150, window_sec=10, api_max=15, api_window=60, ban_sec=60):
        self.max_req = max_req
        self.window_sec = window_sec
        self.api_max = api_max
        self.api_window = api_window
        self.ban_sec = ban_sec
        self.hits = defaultdict(deque)
        self.api_hits = defaultdict(deque)
        self.banned_until = {}
        self.lock = threading.Lock()

    def allow(self, ip, is_api=False):
        now = time.time()
        with self.lock:
            ban_exp = self.banned_until.get(ip, 0)
            if now < ban_exp:
                return False, int(ban_exp - now) + 1

            q = self.hits[ip]
            while q and (now - q[0]) > self.window_sec:
                q.popleft()
            q.append(now)
            if len(q) > self.max_req:
                self.banned_until[ip] = now + self.ban_sec
                return False, self.ban_sec

            if is_api:
                aq = self.api_hits[ip]
                while aq and (now - aq[0]) > self.api_window:
                    aq.popleft()
                aq.append(now)
                if len(aq) > self.api_max:
                    self.banned_until[ip] = now + self.ban_sec
                    return False, self.ban_sec

            return True, 0


WAF_LIMITER = WAFRateLimiter()


def log_security_event(ip, category, path):
    try:
        ts = datetime.now().isoformat()
        line = f"[{ts}] BLOCKED ip={ip} rule={category} path={path[:180]}\n"
        with open(AUDIT_LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line)
    except Exception:
        pass


def inspect_request_waf(raw_path, body_text=""):
    decoded_path = urllib.parse.unquote(raw_path or "")
    clean_path = decoded_path.split("?", 1)[0].lstrip("/")
    base_name = os.path.basename(clean_path).lower()

    if base_name in BLOCKED_FILES or clean_path.startswith(".") or base_name.endswith(".bak"):
        return "SENSITIVE_FILE_BLOCK"

    combined = f"{decoded_path} {body_text}"
    for rule_name, pattern in WAF_SIGNATURES:
        if pattern.search(combined):
            return rule_name

    return None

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

    def _client_ip(self):
        xff = self.headers.get("X-Forwarded-For", "").split(",")[0].strip()
        return xff or (self.client_address[0] if self.client_address else "unknown")

    def _send_waf_error(self, code, message, extra_headers=None):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(json.dumps({"error": message, "status": code}).encode("utf-8"))

    def _waf_check(self, is_api=False, body_text=""):
        ip = self._client_ip()
        allowed, retry_sec = WAF_LIMITER.allow(ip, is_api=is_api)
        if not allowed:
            log_security_event(ip, "RATE_LIMIT_FLOOD", self.path)
            self._send_waf_error(429, "Too many requests. Rate firewall active.", {"Retry-After": str(retry_sec)})
            return False

        rule = inspect_request_waf(self.path, body_text)
        if rule:
            log_security_event(ip, rule, self.path)
            self._send_waf_error(403, f"Blocked by SIMMATHS Firewall ({rule}).")
            return False
        return True

    def end_headers(self):
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-XSS-Protection", "1; mode=block")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Permissions-Policy", 'camera=(self "https://meet.jit.si"), microphone=(self "https://meet.jit.si"), geolocation=(), payment=(), usb=()')
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://unpkg.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; "
            "img-src 'self' data: blob:; frame-src https://meet.jit.si https://meet.google.com; "
            "connect-src 'self' https://script.google.com https://script.googleusercontent.com https://cdn.tailwindcss.com https://unpkg.com; "
            "form-action 'self' https://wa.me; base-uri 'self'; object-src 'none'; frame-ancestors 'none';"
        )
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def do_HEAD(self):
        if not self._waf_check(is_api=False):
            return
        super().do_HEAD()

    def do_OPTIONS(self):
        if not self._waf_check(is_api=False):
            return
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        is_api = self.path.startswith("/api/")
        if not self._waf_check(is_api=is_api):
            return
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
                "status": "ONLINE",
                "firewall": "ACTIVE"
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
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_waf_error(400, "Invalid Content-Length.")
            return
        if length > MAX_POST_BYTES:
            log_security_event(self._client_ip(), "OVERSIZE_PAYLOAD", self.path)
            self._send_waf_error(413, "Payload exceeds 1 MB firewall limit.")
            return
        raw_body = self.rfile.read(length).decode("utf-8", errors="ignore") if length > 0 else ""
        if not self._waf_check(is_api=True, body_text=raw_body):
            return
        if self.path == "/api/trigger-dispatcher":
            run_15min_dispatcher_job()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "message": "15-minute dispatch scan completed."}).encode("utf-8"))
            return
        self._send_waf_error(405, "POST not allowed on this endpoint.")

    def do_PUT(self):
        self._send_waf_error(405, "Method disabled by SIMMATHS Firewall.")

    def do_DELETE(self):
        self._send_waf_error(405, "Method disabled by SIMMATHS Firewall.")

    def do_TRACE(self):
        self._send_waf_error(405, "Method disabled by SIMMATHS Firewall.")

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
