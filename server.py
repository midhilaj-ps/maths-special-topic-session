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
from datetime import datetime

from api.db import SimmathsDatabase
from api.router import ApiRouter

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

PORT = 8080
DATA_FILE = os.path.join(BASE_DIR, "portal-data.json")
AUDIT_LOG_FILE = os.path.join(BASE_DIR, "security-audit.log")
MAX_POST_BYTES = 2 * 1024 * 1024  # 2 MB ceiling against payload flood

# Internal backend/config files that must never be downloadable over HTTP
BLOCKED_FILES = {
    "server.py",
    "render.yaml",
    "google-apps-script-backend.js",
    "security-audit.log",
    "simmaths.db",
    "simmaths.db-journal",
    "simmaths.db-wal",
    "db.py",
    "router.py",
    "__init__.py",
    ".env",
    ".htaccess",
}

DB = SimmathsDatabase(BASE_DIR)
API_ROUTER = ApiRouter(DB)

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

    is_sensitive_api_file = clean_path.startswith("api/") and (clean_path.endswith((".py", ".pyc", ".db")) or clean_path in ("api", "api/"))
    if base_name in BLOCKED_FILES or clean_path.startswith(".") or is_sensitive_api_file or base_name.endswith((".bak", ".db", ".pyc")):
        return "SENSITIVE_FILE_BLOCK"

    combined = f"{decoded_path} {body_text}"
    for rule_name, pattern in WAF_SIGNATURES:
        if pattern.search(combined):
            return rule_name

    return None

def run_15min_dispatcher_job():
    updated_count = DB.run_15min_dispatcher_job()
    if updated_count:
        print(f"[SUSPENSION] Updated {updated_count} expired student access records.")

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
        raw_path = getattr(self, "path", "") or ""
        req_path = raw_path.split("?", 1)[0].lower()
        is_immutable_asset = (req_path.endswith((".png", ".jpg", ".jpeg", ".webp", ".svg", ".woff2", ".css", ".js")) and "?" in raw_path) or req_path.endswith((".png", ".jpg", ".jpeg", ".webp", ".svg", ".woff2"))
        if is_immutable_asset and not req_path.startswith("/api/"):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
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
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Portal-Token")
        self.end_headers()

    def do_GET(self):
        clean_path = urllib.parse.unquote((self.path or "").split("?", 1)[0])
        is_api = clean_path.startswith("/api/")
        if not self._waf_check(is_api=is_api):
            return
        if clean_path in ("/portal", "/portal/"):
            self.path = "/portal.html"
        if is_api and API_ROUTER.handle_get(self, clean_path):
            return
        super().do_GET()

    def do_POST(self):
        clean_path = urllib.parse.unquote((self.path or "").split("?", 1)[0])
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_waf_error(400, "Invalid Content-Length.")
            return
        if length > MAX_POST_BYTES:
            log_security_event(self._client_ip(), "OVERSIZE_PAYLOAD", self.path)
            self._send_waf_error(413, "Payload exceeds 2 MB firewall limit.")
            return
        raw_body = self.rfile.read(length).decode("utf-8", errors="ignore") if length > 0 else ""
        if not self._waf_check(is_api=True, body_text=raw_body):
            return
        if API_ROUTER.handle_post(self, clean_path, raw_body):
            return
        self._send_waf_error(405, "POST not allowed on this endpoint.")

    def do_PUT(self):
        clean_path = urllib.parse.unquote((self.path or "").split("?", 1)[0])
        if not clean_path.startswith("/api/"):
            self._send_waf_error(405, "Method disabled by SIMMATHS Firewall.")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_waf_error(400, "Invalid Content-Length.")
            return
        if length > MAX_POST_BYTES:
            self._send_waf_error(413, "Payload exceeds 2 MB firewall limit.")
            return
        raw_body = self.rfile.read(length).decode("utf-8", errors="ignore") if length > 0 else ""
        if not self._waf_check(is_api=True, body_text=raw_body):
            return
        if API_ROUTER.handle_put(self, clean_path, raw_body):
            return
        self._send_waf_error(405, "PUT not allowed on this endpoint.")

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
