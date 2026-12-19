# D:\WatchNepal\start.py
import subprocess
import webbrowser
import time
import os
import sys

print("🚀 Starting WatchNepal Test Environment...")

# 1. Start the Fake Victim Server (Node.js)
print("   [1/3] Starting Victim Server on Port 9000...")
node_proc = subprocess.Popen(
    ["node", "server.js"], 
    cwd="Test", 
    creationflags=subprocess.CREATE_NEW_CONSOLE
)

# 2. Start the Python API Backend
print("   [2/3] Starting WatchNepal API on Port 8001...")
api_proc = subprocess.Popen(
    [sys.executable, "-m", "uvicorn", "api:app", "--port", "8001"], 
    cwd="backend", 
    creationflags=subprocess.CREATE_NEW_CONSOLE
)

# 3. Open the Frontend Dashboard
time.sleep(2) # Wait 2 seconds for the API to boot up
print("   [3/3] Opening Dashboard in Browser...")
webbrowser.open(os.path.abspath("frontend/index.html"))

print("\n✅ All systems running!")
print("👉 Go to your browser and click 'Check now'.")
print("🛑 Press Ctrl+C in this window to stop all servers.\n")

try:
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("\n🛑 Shutting down servers...")
    node_proc.terminate()
    api_proc.terminate()
    print("✅ Servers stopped. Goodbye!")