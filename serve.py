# Muhandislik Lab uchun oddiy lokal server (keshsiz)
# Ishga tushirish:  python serve.py   →  http://localhost:8080
import http.server, socketserver, os, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.stl': 'model/stl'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a):
        pass

socketserver.TCPServer.allow_reuse_address = True
socketserver.TCPServer.request_queue_size = 128     # sahifa bir vaqtda o'nlab fayl so'raydi: navbat kichik bo'lsa ulanish rad etiladi
with socketserver.ThreadingTCPServer(('', PORT), Handler) as httpd:
    print(f'Muhandislik Lab: http://localhost:{PORT}  (to\'xtatish: Ctrl+C)')
    httpd.serve_forever()
