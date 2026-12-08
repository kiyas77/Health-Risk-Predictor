# Intelligent Healthcare Risk Estimator — Full-stack demo

## Technologies included
- React.js + Vite (frontend)
- Node.js + npm (frontend development/build tooling)
- Node.js + Express (API gateway between React and Python)
- Python + FastAPI (machine-learning service)
- NumPy + SciPy (numerical feature calculations)
- Scikit-learn (synthetic demo-data generation and feature scaling)
- TensorFlow/Keras (demo neural-network classifier)
- MongoDB + PyMongo (prediction-history storage)
- Docker Compose (runs the services consistently on Windows using Linux containers)

## Important safety note
This is an educational software demonstration. Its model is trained at startup on randomly generated synthetic data, **not real patient records or clinically validated data**. Its output is not a medical diagnosis, screening result, or medical advice. Do not use it to make healthcare decisions or enter real patient information. The displayed score only demonstrates the end-to-end software pipeline.

## Easiest way to run on Windows

1. Install **Docker Desktop** for Windows and start it.
2. In Docker Desktop settings, enable **Use the WSL 2 based engine** (if available).
3. Extract this ZIP to a normal folder, for example `C:\Projects\intelligent-healthcare-fullstack`.
4. Open that folder in VS Code: **File → Open Folder**.
5. Open **Terminal → New Terminal**.
6. Check Docker is running:
   ```powershell
   docker --version
   docker compose version
   ```
7. Start the complete application:
   ```powershell
   docker compose up --build
   ```
   The first build downloads dependencies and can take several minutes.
8. Open the frontend: http://localhost:5173
9. API documentation: http://localhost:8000/docs
10. To stop, press `Ctrl+C`, then run:
    ```powershell
    docker compose down
    ```
    To also delete the demo database and model volumes:
    ```powershell
    docker compose down -v
    ```

## If Docker says the WSL engine is unavailable
Open PowerShell as Administrator and run:
```powershell
wsl --update
wsl --install -d Ubuntu
```
Restart Windows if requested. Open Ubuntu once and complete its first-time username/password setup. Start Docker Desktop again and retry `docker compose up --build`.

Do not disable Microsoft Defender, Smart App Control, AppLocker, or other Windows security features. The Python ML dependencies run inside the Linux backend container, avoiding the blocked Windows SciPy DLL load shown in the earlier screenshots.

## Project layout
```text
intelligent-healthcare-fullstack/
├── docker-compose.yml
├── README.md
├── node-api/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       └── main.py
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── style.css
```

## Troubleshooting
- `docker` is not recognized: install Docker Desktop, then close and reopen VS Code.
- Docker daemon/engine error: launch Docker Desktop and wait until it says it is running.
- Port already in use: stop the other app using port 5173, 8000, or 27017, then retry.
- To view logs: `docker compose logs -f backend` or `docker compose logs -f frontend`.
- If you change dependencies, rebuild: `docker compose up --build`.

## Interview explanation
"This is a full-stack educational healthcare-risk estimation demo. React provides the user interface; a Node.js/Express API gateway receives browser requests and forwards them to a Python FastAPI machine-learning service. NumPy and SciPy handle numerical calculations, Scikit-learn prepares synthetic demo data and scales features, and TensorFlow trains a small neural network. MongoDB stores demo prediction history. Docker Compose runs the services in isolated Linux containers."

Only claim these technologies as implemented after you have successfully run the project and verified the features on your machine.
