"""Serve the static application without exposing repository metadata."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from sys import argv

ROOT = Path.cwd().resolve()


class StaticSiteHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(ROOT) or any(
            part.startswith('.') for part in path.relative_to(ROOT).parts
        ):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None


if __name__ == '__main__':
    with ThreadingHTTPServer(('0.0.0.0', int(argv[1])), StaticSiteHandler) as server:
        server.serve_forever()
