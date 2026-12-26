# Yomon internetni taqlid qiladi: python tools/tests/serve-flaky.py (port 8092)
#   /__set?drop=talaba.glb&n=1   — nomi mos fayl n marta yarmida uziladi (n=-1: doim)
#   /__set?hang=komputer&s=25    — nomi mos fayl yarmida s soniya to'xtab turadi
import http.server, os, time, urllib.parse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); S = {'drop': '', 'n': 0, 'hang': '', 's': 0}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=ROOT)
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/__set':
            q = dict(urllib.parse.parse_qsl(u.query)); S.update(drop=q.get('drop', ''), n=int(q.get('n', 0)), hang=q.get('hang', ''), s=int(q.get('s', 0))); self.send_response(204); self.end_headers(); return
        drop = S['drop'] and S['drop'] in u.path and S['n'] != 0; hang = S['hang'] and S['hang'] in u.path
        if not (drop or hang): return super().do_GET()
        if drop and S['n'] > 0: S['n'] -= 1
        b = open(self.translate_path(u.path), 'rb').read(); self.send_response(200); self.send_header('Content-Type', self.guess_type(u.path)); self.send_header('Content-Length', str(len(b))); self.end_headers()
        self.wfile.write(b[:len(b) // 2]); self.wfile.flush()
        if hang: time.sleep(S['s']); self.wfile.write(b[len(b) // 2:])
        self.close_connection = True
http.server.ThreadingHTTPServer(('127.0.0.1', 8092), H).serve_forever()
