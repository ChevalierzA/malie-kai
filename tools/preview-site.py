"""Serve only dist/ on loopback, including the site's custom 404 page."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'dist'


class StaticSite(SimpleHTTPRequestHandler):
    # Reuse loopback connections across images and repeat page visits.
    protocol_version = 'HTTP/1.1'
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        '.webp': 'image/webp',
        '.avif': 'image/avif',
        '.woff2': 'font/woff2',
        '.mjs': 'text/javascript',
    }

    def send_head(self):
        target = Path(self.translate_path(self.path)).resolve()
        if not target.is_relative_to(ROOT):
            self.send_error(403)
            return None
        if target.is_file() or (target / 'index.html').is_file():
            return super().send_head()
        clean_page = target.with_name(target.name + '.html')
        if not target.suffix and clean_page.is_file() and clean_page.resolve().is_relative_to(ROOT):
            self.path = '/' + clean_page.relative_to(ROOT).as_posix()
            return super().send_head()
        page = ROOT / '404.html'
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(page.stat().st_size))
        self.end_headers()
        return page.open('rb')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 96


if __name__ == '__main__':
    os.chdir(ROOT)
    with PreviewServer(('127.0.0.1', 52189), StaticSite) as server:
        print('Preview at http://127.0.0.1:52189/#resin')
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
