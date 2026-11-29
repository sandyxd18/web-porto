#!/bin/sh
set -e

echo "Waiting for database..."
python -c "
import socket, time
s = socket.socket()
while True:
    try:
        s.connect(('db', 5432))
        s.close()
        break
    except Exception:
        time.sleep(1)
"
echo "Database ready."

echo "Seeding database..."
python seed.py

echo "Starting FastAPI app..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
