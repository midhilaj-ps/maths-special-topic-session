"""
SIMMATHS Decoupled REST API Router
Separates Public Website APIs, Auth APIs, and Portal/Admin APIs cleanly.
"""

import json
import re
from datetime import datetime, timedelta


def _clean_text(val, max_len=120):
    return re.sub(r"[<>]", "", str(val or "")).strip()[:max_len]


class ApiRouter:
    """Modular JSON API request dispatcher backed by SimmathsDatabase."""

    def __init__(self, db):
        self.db = db

    def _send_json(self, handler, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        handler.send_response(status)
        handler.send_header("Content-Type", "application/json; charset=utf-8")
        handler.send_header("Content-Length", str(len(body)))
        handler.end_headers()
        handler.wfile.write(body)

    def _extract_token(self, handler):
        auth = handler.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            return auth[7:].strip()
        return (handler.headers.get("X-Portal-Token") or "").strip()

    def _parse_json_body(self, raw_body):
        if not raw_body:
            return {}
        try:
            parsed = json.loads(raw_body)
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return None

    def handle_get(self, handler, clean_path):
        if clean_path == "/api/status":
            data = self.db.get_portal_state()
            leads = self.db.list_enrollments()
            self._send_json(
                handler,
                200,
                {
                    "serverTime": datetime.now().isoformat(),
                    "service": "SIMMATHS Decoupled API Engine",
                    "activeBatches": len(data.get("batches", [])),
                    "totalStudents": len(data.get("students", [])),
                    "newLeads": sum(1 for l in leads if l.get("status") == "NEW"),
                    "dbEngine": "sqlite3",
                    "status": "ONLINE",
                    "firewall": "ACTIVE",
                },
            )
            return True

        if clean_path == "/api/public/summary":
            self._send_json(handler, 200, self.db.get_public_summary())
            return True

        if clean_path == "/api/auth/session":
            token = self._extract_token(handler)
            session = self.db.verify_token(token)
            if not session:
                self._send_json(handler, 401, {"authenticated": False, "error": "Invalid or expired session."})
                return True
            self._send_json(handler, 200, {"authenticated": True, "session": session})
            return True

        if clean_path in ("/api/portal/bootstrap", "/api/data"):
            data = self.db.get_portal_state()
            self._send_json(handler, 200, data)
            return True

        if clean_path == "/api/admin/enrollments":
            self._send_json(handler, 200, {"enrollments": self.db.list_enrollments()})
            return True

        return False

    def handle_post(self, handler, clean_path, raw_body):
        payload = self._parse_json_body(raw_body)
        if payload is None:
            self._send_json(handler, 400, {"error": "Malformed JSON request body."})
            return True

        if clean_path == "/api/public/enrollments":
            name = _clean_text(payload.get("name"), 80)
            phone = _clean_text(payload.get("phone"), 25)
            email = _clean_text(payload.get("email"), 100)
            user_type = _clean_text(payload.get("userType") or "School Student", 60)
            topic = _clean_text(payload.get("topic") or "Algebra", 80)
            preferred_time = _clean_text(payload.get("preferredTime") or "Flexible", 80)

            digits = "".join(ch for ch in phone if ch.isdigit())
            if not name or len(digits) < 7 or len(digits) > 15:
                self._send_json(handler, 400, {"error": "Valid name and phone number required."})
                return True

            created = self.db.create_enrollment(name, phone, email, user_type, topic, preferred_time)
            self._send_json(handler, 201, {"success": True, "enrollment": created})
            return True

        if clean_path == "/api/auth/login":
            role = _clean_text(payload.get("role") or "student", 20).lower()
            identifier = _clean_text(payload.get("identifier"), 120)
            password = str(payload.get("password") or "")[:120]
            if not identifier or not password:
                self._send_json(handler, 400, {"success": False, "error": "User ID and password required."})
                return True

            result, err = self.db.authenticate_user(role, identifier, password)
            if err:
                self._send_json(handler, 401, {"success": False, "error": err})
                return True

            self._send_json(
                handler,
                200,
                {
                    "success": True,
                    "token": result["token"],
                    "session": result["session"],
                    "portalData": result["portalData"],
                },
            )
            return True

        if clean_path == "/api/auth/logout":
            token = self._extract_token(handler)
            self.db.revoke_token(token)
            self._send_json(handler, 200, {"success": True})
            return True

        if clean_path == "/api/portal/state":
            state_obj = payload.get("portalData") if isinstance(payload.get("portalData"), dict) else payload
            if not isinstance(state_obj, dict) or "students" not in state_obj:
                self._send_json(handler, 400, {"error": "Invalid portal state payload."})
                return True
            self.db.save_portal_state(state_obj)
            self._send_json(handler, 200, {"success": True, "savedAt": datetime.now().isoformat()})
            return True

        if clean_path == "/api/admin/enrollments/status":
            lead_id = _clean_text(payload.get("id"), 40)
            status = _clean_text(payload.get("status") or "CONTACTED", 20).upper()
            ok = self.db.update_enrollment_status(lead_id, status)
            if not ok:
                self._send_json(handler, 404, {"error": "Lead not found."})
                return True
            self._send_json(handler, 200, {"success": True, "enrollments": self.db.list_enrollments()})
            return True

        if clean_path == "/api/admin/enrollments/convert":
            lead_id = _clean_text(payload.get("id"), 40)
            batch_id = _clean_text(payload.get("batchId") or "batch-10-cbse", 60)
            lead = self.db.get_enrollment_by_id(lead_id)
            if not lead:
                self._send_json(handler, 404, {"error": "Enrollment lead not found."})
                return True

            data = self.db.get_portal_state()
            students = data.setdefault("students", [])
            next_num = 101 + len(students)
            new_id = f"SIM-{next_num}"
            valid_until = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
            batch_obj = next((b for b in data.get("batches", []) if b.get("id") == batch_id), None)
            fee_amt = int((batch_obj or {}).get("fee") or (batch_obj or {}).get("monthlyFee") or 1500)

            new_student = {
                "id": new_id,
                "name": lead["name"],
                "grade": f"{lead.get('userType') or 'Student'} • {lead.get('topic') or 'Maths'}",
                "phone": lead["phone"],
                "email": lead.get("email") or "",
                "password": "sim",
                "batchId": batch_id,
                "monthlyFee": fee_amt,
                "validUntil": valid_until,
                "status": "ACTIVE",
                "attendancePct": 100,
                "testScores": [],
                "paymentHistory": [],
            }
            students.insert(0, new_student)
            self.db.save_portal_state(data)
            self.db.update_enrollment_status(lead_id, "ENROLLED")
            self._send_json(
                handler,
                200,
                {
                    "success": True,
                    "student": new_student,
                    "portalData": data,
                    "enrollments": self.db.list_enrollments(),
                },
            )
            return True

        if clean_path in ("/api/trigger-dispatcher", "/api/admin/trigger-dispatcher"):
            count = self.db.run_15min_dispatcher_job()
            self._send_json(
                handler,
                200,
                {"success": True, "updatedCount": count, "message": "15-minute dispatch scan completed."},
            )
            return True

        return False

    def handle_put(self, handler, clean_path, raw_body):
        if clean_path == "/api/portal/state":
            return self.handle_post(handler, clean_path, raw_body)
        return False
