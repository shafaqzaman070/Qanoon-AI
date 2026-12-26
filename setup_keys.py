"""Set keys locally; values are hidden during input and never printed."""
from getpass import getpass
from pathlib import Path
import os
from cloud_ai import CONFIG, read_env

root = Path(__file__).resolve().parent
dest = root / ".env"
values = read_env(dest)
print("Qanoon AI — private API configuration")
print("Get Gemini key: https://aistudio.google.com/app/apikey")
print("Get Grok key:   https://console.x.ai/")
print("Press Enter to keep an existing key or skip a provider.")
for label, (key, model, default) in CONFIG.items():
    entered = getpass(f"{label.title()} key ({'already configured' if values.get(key) else 'not configured'}): ").strip()
    if entered:
        if not all(c.isascii() and (c.isalnum() or c in "-_.") for c in entered):
            raise SystemExit("Unexpected key characters; no file written.")
        values[key] = entered
    values.setdefault(key, "")
    values.setdefault(model, default)
temp = root / ".env.tmp"
# Restrict local file permissions on systems that support them.
fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w", encoding="utf-8") as f:
    for name, value in values.items():
        f.write(f"{name}={value}\n")
os.replace(temp, dest)
print("Private .env saved. Do not upload it to GitHub. Start with: py server.py")
