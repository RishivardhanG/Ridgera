"""Launcher for the Ridgera Web Console.

Starts a local HTTP server serving the workspace and opens the interactive
live Ridgera Web Console in the default web browser.
"""

import http.server
import os
import socketserver
import sys
import threading
import time
import webbrowser

PORT = 8765
HOST = "127.0.0.1"


def launch() -> None:
    workspace_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(workspace_dir)

    handler = http.server.SimpleHTTPRequestHandler

    # Allow address reuse
    socketserver.TCPServer.allow_reuse_address = True

    try:
        server = socketserver.TCPServer((HOST, PORT), handler)
    except OSError:
        # If port is in use, try alternate port
        server = socketserver.TCPServer((HOST, PORT + 1), handler)

    server_port = server.server_address[1]
    url = f"http://{HOST}:{server_port}/web/index.html"

    print("=" * 65)
    print("   RIDGERA CONSOLE — LIVE BIOMETRIC PRIVACY PROTECTION")
    print("=" * 65)
    print(f"[*] Serving locally at: {url}")
    print("[*] Launching default web browser...")
    print("[*] Web camera access runs 100% locally on your machine.")
    print("[*] Press Ctrl+C in this terminal to shut down the console server.")
    print("=" * 65)

    # Open browser in a separate thread after 500ms
    def open_browser():
        time.sleep(0.5)
        webbrowser.open(url)

    threading.Thread(target=open_browser, daemon=True).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Shutting down Ridgera Console server.")
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    launch()
