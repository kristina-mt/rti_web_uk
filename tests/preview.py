"""RTi loopback preview. Only known public assets can be read."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes

ROOT = Path(__file__).resolve().parents[1]
ROUTES = set((ROOT / "url-inventory.txt").read_text().splitlines())
ROUTES.update(f"/images/fleet-{width}.avif" for width in (504, 780, 1050, 1536))
mimetypes.add_type("image/avif", ".avif")
ROUTES.update({"/images/logo-header.webp", "/services.css", "/images/service-icons.svg", "/images/key-replacement.webp",
               "/images/whatsapp-icon.webp", "/images/lockout-service.webp"})
ROUTES.discard("/docs/mail-in-form.pdf")
for name in ("privacy", "terms", "ecu-automotive-electronics", "truck-hgv-locksmith",
             "motorcycle-scooter-locksmith", "commercial-fleet-locksmith"):
    ROUTES.update({"/" + name, "/" + name + ".html"})


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        route = urlsplit(self.path).path
        if self.headers.get("Host") not in ("localhost:8741", "127.0.0.1:8741") or route not in ROUTES:
            return self.send_error(404)
        file = ROOT / (route.lstrip("/") or "index.html")
        if not file.suffix:
            file = file.with_suffix(".html")
        if not file.is_file() or ROOT not in file.resolve().parents:
            return self.send_error(404)
        data = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(str(file))[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Content-Security-Policy", "default-src 'self'; connect-src 'none'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command == "GET":
            self.wfile.write(data)

    do_HEAD = do_GET

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8741), Preview).serve_forever()
