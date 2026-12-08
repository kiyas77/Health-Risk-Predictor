# 🏥 Intelligent Healthcare Risk Estimator

<p align="center">
  <strong>Health Risk Predictor Project</strong>
</p>

<p align="center">
  An intelligent healthcare application that estimates potential health risks using patient health parameters and Machine Learning.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React.js-Frontend-blue?logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Python-Machine%20Learning-yellow?logo=python" alt="Python"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/TensorFlow-ML-orange?logo=tensorflow" alt="TensorFlow"/>
</p>

<p align="center">
  <a href="https://github.com/kiyas77/Health-Risk-Predictor">GitHub Repository</a>
  ·
  <a href="https://github.com/kiyas77/Health-Risk-Predictor/issues">Report a Bug</a>
  ·
  <a href="https://github.com/kiyas77/Health-Risk-Predictor/issues">Request a Feature</a>
</p>

---

## 📑 Table of Contents

- [🌟 About the Project](#-about-the-project)
- [📸 Project Screenshots](#-project-screenshots)
- [✨ Features](#-features)
- [🛠️ Technology Stack](#️-technology-stack)
- [🏗️ Project Structure](#️-project-structure)
- [⚙️ Installation](#️-installation)
- [🚀 Running the Project](#-running-the-project)
- [🐳 Docker Setup](#-docker-setup)
- [🔑 Environment Variables](#-environment-variables)
- [🔮 Future Enhancements](#-future-enhancements)
- [⚠️ Disclaimer](#️-disclaimer)
- [📄 License](#-license)
- [👨‍💻 Developer](#-developer)

---

## 🌟 About the Project

The **Intelligent Healthcare Risk Estimator** is a full-stack Machine Learning application designed to estimate potential health risks based on patient health parameters.

The application integrates modern web development technologies with Machine Learning to provide an interactive platform for patient information management, health-risk estimation and data visualization.

Users can enter health information, manage patient records, generate prediction results and view analytical information through an interactive dashboard.

The project demonstrates the integration of Artificial Intelligence, Machine Learning, Full-Stack Development and Database Management in the healthcare domain.

---
### 📸 Screenshots

<div align="center">
  
#### 1. Login Page
<img src="./screenshot/login.png" alt="Login Page" width="85%" />

#### 2. Home Page
<img src="./screenshot/home.png" alt="Home Page" width="85%" />

#### 3. User Dashboard
<img src="./screenshot/dashboard.png" alt="Dashboard" width="85%" />

#### 4. Patient Management
<img src="./screenshot/patient_management.png" alt="Patient Management" width="85%" />

#### 5. Health Risk Prediction
<img src="./screenshot/prediction.png" alt="Prediction Result" width="85%" />

#### 6. PDF Prediction Report
<img src="./screenshot/report.png" alt="PDF Report" width="85%" />

</div>

> 📁 All screenshots are available in the [screenshot folder](./screenshot).



---

## ✨ Features

- **User Authentication:** User registration and login functionality.
- **Patient Management:** Add, view, update and delete patient information.
- **Health Risk Estimation:** Estimate potential health risks using a Machine Learning model.
- **Health Parameter Analysis:** Analyze age, BMI, glucose, systolic blood pressure, heart rate and physical activity.
- **Interactive Dashboard:** Display patient statistics and prediction history.
- **Data Visualization:** Bar charts and pie charts for analytical insights.
- **Prediction History:** View previously generated prediction records.
- **PDF Report:** Generate downloadable prediction reports.
- **REST API Integration:** Communication between frontend and backend services.
- **MongoDB Integration:** Store application and patient information.
- **Docker Support:** Docker configuration for running application services.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- MongoDB
- Mongoose

### Machine Learning and Data Science
- Python
- TensorFlow
- Scikit-learn
- NumPy
- SciPy

### Tools and Technologies
- Visual Studio Code
- Git and GitHub
- Docker
- Docker Compose
- Postman

---

## 🏗️ Project Structure

```text
Health-Risk-Predictor/
│
├── backend/
│   ├── app/
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── style.css
│   │   └── ...
│   ├── package.json
│   └── index.html
│
├── node-api/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── login.png
├── home.png
├── dashboard.png
├── patient_management.png
├── prediction.png
├── report.png
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

## ⚙️ Installation

### Prerequisites

Install the following software before running the project:

- Node.js and npm
- Python 3
- MongoDB
- Git
- Visual Studio Code
- Docker Desktop (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/kiyas77/Health-Risk-Predictor.git
```

### 2. Navigate to the Project

```bash
cd Health-Risk-Predictor
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Node.js Backend Dependencies

Open another terminal:

```bash
cd node-api
npm install
```

### 5. Install Python Dependencies

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

---

## 🚀 Running the Project

Run the following three services in separate VS Code terminals.

### Terminal 1: Python Machine Learning Backend

```bash
cd backend
```

Activate the virtual environment if it is not already active:

```powershell
.\venv\Scripts\Activate.ps1
```

Start the Python API:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

### Terminal 2: Node.js API Server

```bash
cd node-api
npm start
```

### Terminal 3: React Frontend

```bash
cd frontend
npm run dev
```

Open the frontend URL displayed in the terminal. Usually:

```text
http://localhost:5173
```

---

## 🐳 Docker Setup

This project includes Docker configuration files.

To build and start the configured services:

docker compose up --build

To stop the containers:

docker compose down

## 📝 TODOs & Planned Features

Improve Machine Learning model performance.

Add additional health parameters.

Enhance prediction accuracy.

Improve dashboard analytics.

Add advanced patient health analysis.

Enhance PDF report generation.

Improve application security.

Deploy the complete application.

Enhance mobile responsiveness.

## 👋 Contributing

Contributions are welcome!

Fork the Project.

Create your Feature Branch (git checkout -b feature/AmazingFeature).

Commit your Changes (git commit -m 'Add some feature').

Push to the Branch (git push origin feature/AmazingFeature).

Open a Pull Request.

Don't forget to give the project a ⭐ star!

## ❔ FAQ

Q: What is the purpose of this project?

To estimate potential health risks using patient health information and Machine Learning.

Q: Which technologies are used?

React.js, Node.js, Express.js, MongoDB, Python, NumPy, SciPy, Scikit-learn, and TensorFlow.

Q: Does the application generate reports?

Yes. The application supports downloadable PDF health reports.

Q: Does this application provide medical diagnosis?

No. It is an educational health-risk estimation project and does not replace professional medical advice or diagnosis.

## ⚠️ License

This project is developed for educational and academic purposes.

## 🤝 Contact

Email - <a href="mailto:kiyasmohamed174@gmail.com">kiyasmohamed174@gmail.com</a>
LinkedIn - [kiyas_mohamed](https://www.linkedin.com/in/s-kiyas-mohamed-580a36409)

## 💎 Acknowledgements

React.js

Node.js

MongoDB

Python

NumPy

SciPy

Scikit-learn

TensorFlow

Docker

OpenAI

Shields.io

<p align="right">
  <a href="#readme-top">Back to top ⬆️</a>
