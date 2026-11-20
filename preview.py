from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import webbrowser


class Portfolio(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).resolve().parent), **kwargs)

    def send_head(self):
        if urlsplit(self.path).path == '/awards':
            self.send_response(302)
            self.send_header('Location', '/about')
            self.end_headers()
            return None
        if urlsplit(self.path).path in ('/', '/work', '/about', '/project'):
            self.path = '/index.html'
        return super().send_head()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=0)
    parser.add_argument('--open', action='store_true')
    options = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', options.port), Portfolio) as server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(url, flush=True)
        if options.open:
            webbrowser.open(url)
        server.serve_forever()
