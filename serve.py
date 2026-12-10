"""Lokaler Server für SkillWerk Nord – ohne Browser-Cache, damit Änderungen sofort sichtbar sind.
Start: python3 serve.py   (dann http://localhost:8080 öffnen)
"""
import http.server
import socketserver
import os

PORT = int(os.environ.get("PORT", 8080))
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), NoCacheHandler) as httpd:
    print(f"SkillWerk Nord läuft auf http://localhost:{PORT}")
    httpd.serve_forever()
