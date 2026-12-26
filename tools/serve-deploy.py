# deploy/ papkasini Netlify kabi beradi: _headers dagi sarlavhalar bilan. Yuklashdan oldin sinash uchun.
# Ishga tushirish (loyiha papkasidan):  python tools/serve-deploy.py 8091
import fnmatch, functools, http.server, os, sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'deploy')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8091


def rules():
    out, cur = [], None
    for line in open(os.path.join(ROOT, '_headers'), encoding='utf-8-sig'):
        if not line.strip() or line.startswith('#'):
            continue
        if not line[0].isspace():
            cur = (line.strip(), [])
            out.append(cur)
        else:
            k, v = line.strip().split(':', 1)
            cur[1].append((k.strip(), v.strip()))
    return out


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.stl': 'model/stl'}

    def end_headers(self):
        path = self.path.split('?')[0]
        for pat, hs in rules():
            if fnmatch.fnmatch(path, pat):
                for k, v in hs:
                    if k != 'Cache-Control':
                        self.send_header(k, v)
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer.request_queue_size = 128
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Handler, directory=ROOT)).serve_forever()
