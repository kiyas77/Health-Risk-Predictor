import os
import logging
from datetime import datetime, timezone
from typing import Optional

import numpy as np
from scipy.special import expit
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import tensorflow as tf
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("healthcare-demo")

app = FastAPI(
    title="Intelligent Healthcare Risk Estimator API",
    description="Educational demo only. Not clinically validated; not for medical decisions.",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

mongo_collection = None
mongo_client = None
model = None
scaler = None
evaluation_metrics = {}
FEATURES = ["age", "bmi", "glucose", "systolic_bp", "heart_rate", "activity_hours"]


class PatientInput(BaseModel):
    age: int = Field(ge=18, le=100)
    bmi: float = Field(ge=10, le=70)
    glucose: float = Field(ge=40, le=500)
    systolic_bp: float = Field(ge=60, le=260)
    heart_rate: float = Field(ge=30, le=220)
    activity_hours: float = Field(ge=0, le=24)


def connect_mongo():
    global mongo_client, mongo_collection
    url = os.getenv("MONGO_URL", "mongodb://localhost:27017")
    try:
        mongo_client = MongoClient(url, serverSelectionTimeoutMS=1800)
        mongo_client.admin.command("ping")
        mongo_collection = mongo_client[os.getenv("MONGO_DB", "healthcare_demo")]["predictions"]
        log.info("MongoDB connected")
    except Exception as exc:
        mongo_collection = None
        log.warning("MongoDB unavailable; history will be disabled: %s", exc)


def train_demo_model():
    """Train a toy classifier on generated synthetic data, never patient records."""
    global model, scaler, evaluation_metrics
    rng = np.random.default_rng(42)
    X, y = make_classification(
        n_samples=2400, n_features=6, n_informative=5, n_redundant=0,
        n_classes=2, weights=[0.58, 0.42], class_sep=0.9, random_state=42
    )
    # Convert the synthetic feature columns to plausible-looking UI ranges.
    X[:, 0] = np.clip(18 + (X[:, 0] + 3) * 12, 18, 90)       # age
    X[:, 1] = np.clip(25 + X[:, 1] * 5, 15, 55)             # BMI
    X[:, 2] = np.clip(110 + X[:, 2] * 25, 55, 260)          # glucose
    X[:, 3] = np.clip(125 + X[:, 3] * 20, 80, 220)          # systolic BP
    X[:, 4] = np.clip(75 + X[:, 4] * 12, 45, 150)           # heart rate
    X[:, 5] = np.clip(3 + X[:, 5] * 1.5, 0, 12)             # activity hours

    X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
    )
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train).astype(np.float32)
    x_test_scaled = scaler.transform(X_test).astype(np.float32)

    tf.keras.utils.set_random_seed(42)
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(6,)),
        tf.keras.layers.Dense(16, activation="relu"),
        tf.keras.layers.Dropout(0.15),
        tf.keras.layers.Dense(8, activation="relu"),
        tf.keras.layers.Dense(1, activation="sigmoid"),
    ])
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    model.fit(X_train_scaled, y_train, epochs=5, batch_size=32, verbose=0)
    y_pred = (model.predict(x_test_scaled, verbose=0).ravel() >= 0.5).astype(int)


    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred)


    evaluation_metrics = {
        "accuracy": round(float(accuracy), 4),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1_score": round(float(f1), 4),
        "confusion_matrix": cm.tolist()
    }


    log.info(f"Accuracy: {accuracy:.4f}")
    log.info(f"Precision: {precision:.4f}")
    log.info(f"Recall: {recall:.4f}")
    log.info(f"F1 Score: {f1:.4f}")
    log.info(f"Confusion Matrix:\n{cm}")

    log.info("Synthetic demonstration model trained")


@app.on_event("startup")
def startup():
    train_demo_model()
    connect_mongo()


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "mongo_connected": mongo_collection is not None,
        "warning": "Synthetic educational model only; not medical advice."
    }

@app.get("/api/metrics")
def get_metrics():
    return evaluation_metrics


@app.post("/api/predict")
def predict(data: PatientInput):
    values = np.array([[getattr(data, name) for name in FEATURES]], dtype=np.float32)
    scaled = scaler.transform(values).astype(np.float32)
    raw_probability = float(model.predict(scaled, verbose=0)[0][0])
    # SciPy numerical function is used to keep the numerical stack explicit in this demo.
    probability = float(expit(np.log(np.clip(raw_probability, 1e-6, 1 - 1e-6) /
                                      (1 - np.clip(raw_probability, 1e-6, 1 - 1e-6)))))
    result = {
        "prediction": "Demo pattern A" if probability >= 0.5 else "Demo pattern B",
        "probability": round(probability * 100, 1),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "disclaimer": "Synthetic educational demonstration only. Not a diagnosis, screening result, or medical advice. Do not use for healthcare decisions."
    }
    if mongo_collection is not None:
        try:
            mongo_collection.insert_one({"input": data.model_dump(), **result})
        except PyMongoError as exc:
            log.warning("Could not save demo history: %s", exc)
    return result


@app.get("/api/history")
def history(limit: int = 20):
    if mongo_collection is None:
        return {"items": [], "message": "MongoDB is not connected; history is unavailable."}
    try:
        docs = list(mongo_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(min(max(limit, 1), 100)))
        return {"items": docs}
    except PyMongoError:
        return {"items": [], "message": "Could not retrieve history."}
