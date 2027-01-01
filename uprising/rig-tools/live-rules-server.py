# Serves this folder on port 8125 with the live page's strict loading rules. Check both pages here before putting them online.
import http.server,sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(s):
        s.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; font-src https: data:; img-src 'self' data: blob:; connect-src 'self'"); super().end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('',8125),H).serve_forever()
