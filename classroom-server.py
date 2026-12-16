#!/usr/bin/env python3
"""
Operation McAloo — Zero-Dependency Classroom Wi-Fi Server (Top 60 Live Dashboard)
Serves the game to all 60 students over local Wi-Fi / Mobile Hotspot and aggregates
live scores in memory + scores.json.
"""
import http.server
import json
import os
import socket
import threading
from urllib.parse import urlparse

PORT = 8080
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SCORES_FILE = os.path.join(BASE_DIR, "classroom_scores.json")
LOCK = threading.Lock()


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def load_scores():
    if os.path.exists(SCORES_FILE):
        try:
            with open(SCORES_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict):
                    return data
        except Exception:
            pass
    return {}


def save_scores(scores):
    try:
        with open(SCORES_FILE, "w", encoding="utf-8") as f:
            json.dump(scores, f, indent=2)
    except Exception:
        pass


SCORES = load_scores()


class ClassroomHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, obj, code=200):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/info":
            ip = get_local_ip()
            self._send_json({"ip": ip, "port": PORT, "joinUrl": f"http://{ip}:{PORT}/"})
            return
        if parsed.path == "/api/leaderboard":
            with LOCK:
                rows = list(SCORES.values())
            rows.sort(key=lambda r: (float(r.get("profit", -9999)), float(r.get("trust", 0))), reverse=True)
            self._send_json({"count": len(rows), "top60": rows[:60]})
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            payload = {}

        if parsed.path == "/api/submit":
            key = str(payload.get("studentId") or payload.get("team") or "Anonymous").strip()[:40]
            if not key:
                key = "Anonymous"
            entry = {
                "studentId": key,
                "team": str(payload.get("team") or key)[:32],
                "status": str(payload.get("status") or "Playing")[:32],
                "profit": round(float(payload.get("profit", 0)), 1),
                "revenue": round(float(payload.get("revenue", 45)), 1),
                "share": int(round(float(payload.get("share", 8)))),
                "trust": int(round(float(payload.get("trust", 38)))),
                "ife": round(float(payload.get("ife", 0)), 2),
                "efe": round(float(payload.get("efe", 0)), 2),
                "cpm": round(float(payload.get("cpm", 0)), 2),
                "endingTitle": str(payload.get("endingTitle") or "In Progress")[:64],
                "ts": int(payload.get("ts", 0)),
            }
            with LOCK:
                SCORES[key.lower()] = entry
                save_scores(SCORES)
                total = len(SCORES)
            self._send_json({"ok": True, "totalStudents": total})
            return

        if parsed.path == "/api/clear":
            with LOCK:
                SCORES.clear()
                save_scores(SCORES)
            self._send_json({"ok": True})
            return

        self._send_json({"error": "Not found"}, 404)

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    ip = get_local_ip()
    print("=" * 64)
    print("  OPERATION McALOO — LIVE CLASSROOM SERVER (UP TO 60+ STUDENTS)")
    print("=" * 64)
    print(f"  STUDENT JOIN LINK (Wi-Fi / Hotspot):  http://{ip}:{PORT}/")
    print(f"  TEACHER TOP-60 DASHBOARD:             http://localhost:{PORT}/?mode=dashboard")
    print("  Press Ctrl+C to stop the server.")
    print("=" * 64)
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), ClassroomHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
