"""
SIMMATHS Decoupled Database Engine (SQLite3 + JSON Seed Migration)
Provides thread-safe storage for Portal/Admin state, Website Enrollments, and Auth Sessions.
"""

import json
import os
import secrets
import sqlite3
import threading
import time
from datetime import datetime


class SimmathsDatabase:
    """Thread-safe SQLite database layer decoupled from static website assets."""

    def __init__(self, base_dir):
        self.base_dir = base_dir
        self.db_path = os.path.join(base_dir, "simmaths.db")
        self.seed_file = os.path.join(base_dir, "portal-data.json")
        self.lock = threading.Lock()
        self._init_schema()
        self._seed_initial_data()

    def _connect(self):
        conn = sqlite3.connect(self.db_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self):
        with self.lock:
            conn = self._connect()
            try:
                cur = conn.cursor()
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS portal_snapshot (
                        id INTEGER PRIMARY KEY CHECK (id = 1),
                        data_json TEXT NOT NULL,
                        updated_at TEXT NOT NULL
                    )
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS enrollments (
                        id TEXT PRIMARY KEY,
                        name TEXT NOT NULL,
                        phone TEXT NOT NULL,
                        email TEXT DEFAULT '',
                        user_type TEXT DEFAULT 'School Student',
                        topic TEXT DEFAULT 'Algebra',
                        preferred_time TEXT DEFAULT '',
                        status TEXT DEFAULT 'NEW',
                        notes TEXT DEFAULT '',
                        created_at TEXT NOT NULL
                    )
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS auth_sessions (
                        token TEXT PRIMARY KEY,
                        role TEXT NOT NULL,
                        user_id TEXT NOT NULL,
                        display_name TEXT NOT NULL,
                        expires_at INTEGER NOT NULL
                    )
                    """
                )
                conn.commit()
            finally:
                conn.close()

    def _seed_initial_data(self):
        with self.lock:
            conn = self._connect()
            try:
                row = conn.execute("SELECT id FROM portal_snapshot WHERE id = 1").fetchone()
                if row is not None:
                    return
                seed_data = {
                    "settings": {
                        "instituteName": "SIMMATHS - Online Maths Training by EEYES",
                        "helpline": "8590987327",
                        "email": "simmathskerala@gmail.com",
                    },
                    "staff": [],
                    "batches": [],
                    "students": [],
                    "dispatchLogs": [],
                }
                if os.path.exists(self.seed_file):
                    try:
                        with open(self.seed_file, "r", encoding="utf-8") as f:
                            seed_data = json.load(f)
                    except Exception:
                        pass
                now_iso = datetime.now().isoformat()
                conn.execute(
                    "INSERT INTO portal_snapshot (id, data_json, updated_at) VALUES (1, ?, ?)",
                    (json.dumps(seed_data, ensure_ascii=False), now_iso),
                )
                conn.commit()
            finally:
                conn.close()

    def get_portal_state(self):
        with self.lock:
            conn = self._connect()
            try:
                row = conn.execute("SELECT data_json FROM portal_snapshot WHERE id = 1").fetchone()
                if row:
                    return json.loads(row["data_json"])
            finally:
                conn.close()
        return {"settings": {}, "staff": [], "batches": [], "students": [], "dispatchLogs": []}

    def save_portal_state(self, data):
        if not isinstance(data, dict):
            return False
        now_iso = datetime.now().isoformat()
        payload = json.dumps(data, ensure_ascii=False)
        with self.lock:
            conn = self._connect()
            try:
                conn.execute(
                    """
                    INSERT INTO portal_snapshot (id, data_json, updated_at)
                    VALUES (1, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
                    """,
                    (payload, now_iso),
                )
                conn.commit()
            finally:
                conn.close()
        return True

    def get_public_summary(self):
        data = self.get_portal_state()
        batches = data.get("batches", []) or []
        students = data.get("students", []) or []
        total_capacity = 0
        public_batches = []

        for b in batches:
            cap = int(b.get("maxSeats") or b.get("capacity") or 15)
            enrolled = sum(1 for st in students if st.get("batchId") == b.get("id"))
            remaining = max(1, cap - enrolled)
            total_capacity += remaining
            public_batches.append({
                "id": b.get("id"),
                "name": b.get("name"),
                "timing": b.get("timing") or b.get("schedule"),
                "fee": b.get("fee") or b.get("monthlyFee"),
                "seatsLeft": remaining,
            })

        # Keep marketing slot scarcity realistic (2-6 slots) while reflecting active batches
        slots_left = min(6, max(2, total_capacity % 7 if total_capacity > 6 else total_capacity or 3))
        return {
            "slotsLeft": slots_left,
            "activeBatchCount": len(batches),
            "enrolledStudents": len(students),
            "batches": public_batches,
            "service": "SIMMATHS API",
        }

    def create_enrollment(self, name, phone, email, user_type, topic, preferred_time):
        lead_id = f"LEAD-{int(time.time() * 1000) % 10000000}"
        created_at = datetime.now().isoformat(timespec="seconds")
        with self.lock:
            conn = self._connect()
            try:
                conn.execute(
                    """
                    INSERT INTO enrollments (id, name, phone, email, user_type, topic, preferred_time, status, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, 'NEW', ?)
                    """,
                    (lead_id, name, phone, email, user_type, topic, preferred_time, created_at),
                )
                conn.commit()
            finally:
                conn.close()
        return {
            "id": lead_id,
            "name": name,
            "phone": phone,
            "email": email,
            "userType": user_type,
            "topic": topic,
            "preferredTime": preferred_time,
            "status": "NEW",
            "createdAt": created_at,
        }

    def list_enrollments(self):
        with self.lock:
            conn = self._connect()
            try:
                rows = conn.execute(
                    """
                    SELECT id, name, phone, email, user_type, topic, preferred_time, status, notes, created_at
                    FROM enrollments
                    ORDER BY created_at DESC
                    LIMIT 200
                    """
                ).fetchall()
                return [
                    {
                        "id": r["id"],
                        "name": r["name"],
                        "phone": r["phone"],
                        "email": r["email"],
                        "userType": r["user_type"],
                        "topic": r["topic"],
                        "preferredTime": r["preferred_time"],
                        "status": r["status"],
                        "notes": r["notes"] or "",
                        "createdAt": r["created_at"],
                    }
                    for r in rows
                ]
            finally:
                conn.close()

    def update_enrollment_status(self, lead_id, status):
        allowed = {"NEW", "CONTACTED", "ENROLLED", "ARCHIVED"}
        clean_status = status if status in allowed else "CONTACTED"
        with self.lock:
            conn = self._connect()
            try:
                cur = conn.execute(
                    "UPDATE enrollments SET status = ? WHERE id = ?",
                    (clean_status, lead_id),
                )
                conn.commit()
                return cur.rowcount > 0
            finally:
                conn.close()

    def get_enrollment_by_id(self, lead_id):
        with self.lock:
            conn = self._connect()
            try:
                r = conn.execute(
                    "SELECT id, name, phone, email, user_type, topic, preferred_time, status, created_at FROM enrollments WHERE id = ?",
                    (lead_id,),
                ).fetchone()
                if not r:
                    return None
                return {
                    "id": r["id"],
                    "name": r["name"],
                    "phone": r["phone"],
                    "email": r["email"],
                    "userType": r["user_type"],
                    "topic": r["topic"],
                    "preferredTime": r["preferred_time"],
                    "status": r["status"],
                    "createdAt": r["created_at"],
                }
            finally:
                conn.close()

    def authenticate_user(self, role, identifier, password):
        data = self.get_portal_state()
        ident = (identifier or "").strip()
        ident_lower = ident.lower()
        ident_digits = "".join(ch for ch in ident if ch.isdigit())
        pw = (password or "").strip()

        session_info = None
        if role == "student":
            for s in data.get("students", []):
                s_phone = "".join(ch for ch in str(s.get("phone", "")) if ch.isdigit())
                if (
                    str(s.get("id", "")).lower() == ident_lower
                    or str(s.get("email", "")).lower() == ident_lower
                    or (ident_digits and s_phone and ident_digits in s_phone)
                ):
                    expected = s.get("password") or "sim"
                    if pw != expected:
                        return None, f"Incorrect password for {s.get('name', 'Student')}."
                    session_info = {
                        "role": "student",
                        "id": s["id"],
                        "name": s.get("name", "Student"),
                        "desc": f"{s.get('grade') or 'Student'} • ID: {s['id']}",
                    }
                    break
            if session_info is None:
                return None, f"Student with ID or phone '{ident}' was not found."

        elif role == "staff":
            for st in data.get("staff", []):
                st_phone = "".join(ch for ch in str(st.get("phone", "")) if ch.isdigit())
                if (
                    str(st.get("id", "")).lower() == ident_lower
                    or str(st.get("username", "")).lower() == ident_lower
                    or str(st.get("email", "")).lower() == ident_lower
                    or (ident_digits and st_phone and ident_digits in st_phone)
                ):
                    expected = st.get("password") or "sim"
                    if pw != expected:
                        return None, f"Incorrect password for {st.get('name', 'Staff')}."
                    session_info = {
                        "role": "staff",
                        "id": st["id"],
                        "name": st.get("name", "Faculty"),
                        "desc": st.get("designation") or "Faculty Member",
                    }
                    break
            if session_info is None:
                return None, f"Faculty account '{ident}' was not found."

        elif role == "admin":
            creds = data.get("settings", {}).get("adminCredentials", {}) or {}
            expected_user = (creds.get("username") or "admin").lower()
            expected_pass = creds.get("password") or "simmaths2026"
            if ident_lower not in (expected_user, "admin", "simmathskerala@gmail.com"):
                return None, "Invalid administrator username."
            if pw != expected_pass:
                return None, "Incorrect administrator password."
            session_info = {
                "role": "admin",
                "id": "ADMIN-01",
                "name": "EEYES Administrator",
                "desc": "SIMMATHS Admin Panel • Full System Access",
            }
        else:
            return None, "Unsupported login role."

        token = secrets.token_urlsafe(32)
        expires_at = int(time.time()) + 86400 * 7
        with self.lock:
            conn = self._connect()
            try:
                conn.execute(
                    "INSERT INTO auth_sessions (token, role, user_id, display_name, expires_at) VALUES (?, ?, ?, ?, ?)",
                    (token, session_info["role"], session_info["id"], session_info["name"], expires_at),
                )
                conn.commit()
            finally:
                conn.close()

        return {"token": token, "session": session_info, "portalData": data}, None

    def verify_token(self, token):
        if not token:
            return None
        now_ts = int(time.time())
        with self.lock:
            conn = self._connect()
            try:
                r = conn.execute(
                    "SELECT token, role, user_id, display_name, expires_at FROM auth_sessions WHERE token = ?",
                    (token,),
                ).fetchone()
                if not r or r["expires_at"] < now_ts:
                    if r:
                        conn.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
                        conn.commit()
                    return None
                return {
                    "token": r["token"],
                    "role": r["role"],
                    "id": r["user_id"],
                    "name": r["display_name"],
                }
            finally:
                conn.close()

    def revoke_token(self, token):
        if not token:
            return
        with self.lock:
            conn = self._connect()
            try:
                conn.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
                conn.commit()
            finally:
                conn.close()

    def run_15min_dispatcher_job(self):
        data = self.get_portal_state()
        if not data:
            return 0
        now = datetime.now()
        time_str = now.strftime("Today @ %I:%M %p")
        updated_count = 0

        for st in data.get("students", []):
            valid_until_str = st.get("validUntil")
            if valid_until_str:
                try:
                    valid_date = datetime.strptime(valid_until_str, "%Y-%m-%d")
                    if valid_date.date() < now.date() and st.get("status") != "SUSPENDED":
                        st["status"] = "SUSPENDED"
                        updated_count += 1
                        logs = data.setdefault("dispatchLogs", [])
                        logs.insert(
                            0,
                            {
                                "id": f"LOG-AUTO-{int(time.time())}",
                                "timestamp": time_str,
                                "batchId": st.get("batchId"),
                                "studentName": st.get("name"),
                                "studentId": st.get("id"),
                                "type": "ACCESS_RESTRICTED",
                                "channel": "SYSTEM_CRON",
                                "meetUrl": "BLOCKED",
                                "details": f"Monthly tuition fee expired on {valid_until_str}. Student access suspended from live sessions.",
                                "status": "WARNING",
                            },
                        )
                except Exception:
                    pass

        if updated_count > 0:
            self.save_portal_state(data)
        return updated_count
