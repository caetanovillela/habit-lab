"""Servidor local para desenvolver o Habit Lab:  python tools/serve.py [porta]"""
import http.server, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5173


class Handler(http.server.SimpleHTTPRequestHandler):
    # No Windows o registro pode dizer que .js é text/plain, e o navegador recusa módulos assim.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_PUT(self):
        # A forja (tools/forge) grava aqui as imagens que renderiza.
        name = self.path.lstrip("/")
        if not re.fullmatch(r"(art|icons)/[a-z0-9-]+\.(webp|png)", name, re.I):
            return self.send_error(403)
        (ROOT / name).write_bytes(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204)
        self.end_headers()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # o padrão (5) recusa conexões quando o app pede tudo de uma vez

    def handle_error(self, request, client_address):
        if not isinstance(sys.exception(), ConnectionError):  # o navegador desistiu de um arquivo: normal
            super().handle_error(request, client_address)


print(f"Habit Lab em http://localhost:{PORT}")
Server(("127.0.0.1", PORT), Handler).serve_forever()
