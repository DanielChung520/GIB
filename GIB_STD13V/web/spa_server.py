#!/usr/bin/env python3
import http.server
import socketserver
import os
import urllib.request
import urllib.parse
import urllib.error

PORT = 7777
API_UPSTREAM = "http://localhost:7778"
DIRECTORY = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dist")


def proxy_to_api(method, path, headers, body):
    url = API_UPSTREAM + path
    req = urllib.request.Request(url, data=body, method=method)
    for k, v in headers.items():
        if k.lower() in ("host", "content-length", "transfer-encoding"):
            continue
        req.add_header(k, v)
    try:
        resp = urllib.request.urlopen(req, timeout=30)
        return resp.status, resp.headers, resp.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()
    except urllib.error.URLError:
        return 502, {"Content-Type": "application/json"}, b'{"error":"API unreachable"}'


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def _proxy(self, method):
        content_len = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_len) if content_len > 0 else None
        status, resp_headers, resp_body = proxy_to_api(
            method, self.path, dict(self.headers), body
        )
        self.send_response(status)
        for k, v in resp_headers.items():
            if k.lower() in ("transfer-encoding", "content-encoding"):
                continue
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(resp_body)

    def do_GET(self):
        if self.path.startswith("/api/"):
            return self._proxy("GET")
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path):
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/"):
            return self._proxy("POST")

    def do_PATCH(self):
        if self.path.startswith("/api/"):
            return self._proxy("PATCH")

    def do_DELETE(self):
        if self.path.startswith("/api/"):
            return self._proxy("DELETE")


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
    print(f"SPA server serving {DIRECTORY} at port {PORT}")
    print(f"API proxy: /api/* -> {API_UPSTREAM}")
    httpd.serve_forever()
