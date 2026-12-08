import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import "./style.css";
import "./login_registration_styles.css";

const API = "http://localhost:3000/api";

const initialForm = {
  age: 35,
  bmi: 24,
  glucose: 100,
  systolic_bp: 120,
  heart_rate: 72,
  activity_hours: 3,
};

const fields = [
  {
    name: "age",
    label: "Age (years)",
    min: 18,
    max: 100,
    step: 1,
  },
  {
    name: "bmi",
    label: "BMI",
    min: 10,
    max: 70,
    step: 0.1,
  },
  {
    name: "glucose",
    label: "Glucose (mg/dL)",
    min: 40,
    max: 500,
    step: 1,
  },
  {
    name: "systolic_bp",
    label: "Systolic Blood Pressure (mmHg)",
    min: 60,
    max: 260,
    step: 1,
  },
  {
    name: "heart_rate",
    label: "Heart Rate (bpm)",
    min: 30,
    max: 220,
    step: 1,
  },
  {
    name: "activity_hours",
    label: "Activity (hours/week)",
    min: 0,
    max: 24,
    step: 0.5,
  },
];


function DonutChart({ items, emptyMessage }) {
  const colors = ["#168b91", "#5478b8", "#e6a23c", "#8b6cc1", "#d46b82"];
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (!total) {
    return <p className="muted">{emptyMessage}</p>;
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "28px", flexWrap: "wrap", padding: "12px 0" }}>
      <svg viewBox="0 0 120 120" role="img" aria-label="Donut chart" style={{ width: "min(190px, 48%)", minWidth: "145px" }}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e8eef0" strokeWidth="17" />
        <g transform="rotate(-90 60 60)">
          {items.map((item, index) => {
            const length = (item.value / total) * circumference;
            const circle = (
              <circle
                key={item.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={colors[index % colors.length]}
                strokeWidth="17"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return circle;
          })}
        </g>
        <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="700" fill="#243746">{total}</text>
        <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#718096">TOTAL</text>
      </svg>
      <div style={{ display: "grid", gap: "10px", minWidth: "145px" }}>
        {items.map((item, index) => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "9px", fontSize: "13px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: colors[index % colors.length], flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerticalBarChart({ items, valueKey = "value", labelKey = "label", color = "#168b91", suffix = "" }) {
  const width = 520;
  const height = 250;
  const left = 42;
  const right = 16;
  const top = 22;
  const bottom = 54;
  const chartHeight = height - top - bottom;
  const chartWidth = width - left - right;
  const maxValue = Math.max(1, ...items.map((item) => Number(item[valueKey]) || 0));
  const slot = chartWidth / Math.max(items.length, 1);
  const barWidth = Math.min(54, slot * 0.56);

  if (!items.length) return <p className="muted">No chart data available yet.</p>;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Vertical bar chart" style={{ width: "100%", height: "auto", display: "block" }}>
      {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
        const y = top + chartHeight * (1 - fraction);
        return (
          <g key={fraction}>
            <line x1={left} y1={y} x2={width - right} y2={y} stroke="#e7edf1" strokeWidth="1" />
            <text x={left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#718096">{Math.round(maxValue * fraction)}</text>
          </g>
        );
      })}
      {items.map((item, index) => {
        const value = Math.max(0, Number(item[valueKey]) || 0);
        const barHeight = (value / maxValue) * chartHeight;
        const x = left + slot * index + (slot - barWidth) / 2;
        const y = top + chartHeight - barHeight;
        return (
          <g key={item[labelKey]}>
            <rect x={x} y={y} width={barWidth} height={Math.max(2, barHeight)} rx="7" fill={color} />
            <text x={x + barWidth / 2} y={Math.max(13, y - 7)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#243746">{value}{suffix}</text>
            <text x={x + barWidth / 2} y={height - 22} textAnchor="middle" fontSize="11" fill="#526273">{item[labelKey]}</text>
          </g>
        );
      })}
      <line x1={left} y1={top + chartHeight} x2={width - right} y2={top + chartHeight} stroke="#aebbc5" />
    </svg>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiOnline, setApiOnline] = useState(false);
  const [mongoConnected, setMongoConnected] = useState(false);
  const [historyMessage, setHistoryMessage] = useState("");

  // Authentication state
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("healthcare_user")) || null;
    } catch {
      return null;
    }
  });

  // Patient management state
  const [patients, setPatients] = useState([]);
  const [patientLoading, setPatientLoading] = useState(false);
  const [patientError, setPatientError] = useState("");
  const [patientMessage, setPatientMessage] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [editingPatientId, setEditingPatientId] = useState(null);
  const [patientForm, setPatientForm] = useState({
    name: "", age: 35, gender: "Other", phone: "", email: "",
    bmi: 24, glucose: 100, systolic_bp: 120, heart_rate: 72, activity_hours: 3
  });

  async function checkHealth() {
    try {
      const response = await fetch(`${API}/health`);
      if (!response.ok) {
        throw new Error("API connection failed");
      }

      const data = await response.json();

      setApiOnline(data.status === "ok");
      setMongoConnected(data.mongo_connected === true);
    } catch (err) {
      setApiOnline(false);
      setMongoConnected(false);
    }
  }

  async function loadHistory() {
    try {
      const response = await fetch(`${API}/history?limit=20`);

      if (!response.ok) {
        throw new Error("Could not load history");
      }

      const data = await response.json();

      setHistory(data.items || []);
      setHistoryMessage(data.message || "");
    } catch (err) {
      setHistoryMessage("Unable to load prediction history.");
    }
  }

  useEffect(() => {
    checkHealth();
  }, []);

  useEffect(() => {
    if (user) {
      loadHistory();
      loadPatients();
    }
  }, [user]);

  async function loadPatients() {
    const token = localStorage.getItem("healthcare_token");
    if (!token) return;
    setPatientLoading(true);
    setPatientError("");
    try {
      const response = await fetch(`${API}/patients`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to load patients.");
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      setPatientError(err.message || "Unable to load patients.");
    } finally {
      setPatientLoading(false);
    }
  }

  function handlePatientChange(event) {
    const { name, value } = event.target;
    const numericFields = ["age", "bmi", "glucose", "systolic_bp", "heart_rate", "activity_hours"];
    setPatientForm((current) => ({
      ...current,
      [name]: numericFields.includes(name) ? (value === "" ? "" : Number(value)) : value
    }));
  }

  function resetPatientForm() {
    setPatientForm({ name: "", age: 35, gender: "Other", phone: "", email: "", bmi: 24, glucose: 100, systolic_bp: 120, heart_rate: 72, activity_hours: 3 });
    setEditingPatientId(null);
  }

  async function savePatient(event) {
    event.preventDefault();
    const token = localStorage.getItem("healthcare_token");
    if (!token) { setPatientError("Please log in again."); return; }
    setPatientLoading(true);
    setPatientError("");
    setPatientMessage("");
    try {
      const url = editingPatientId ? `${API}/patients/${editingPatientId}` : `${API}/patients`;
      const response = await fetch(url, {
        method: editingPatientId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(patientForm)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to save patient.");
      setPatientMessage(data.message || "Patient saved successfully.");
      resetPatientForm();
      await loadPatients();
    } catch (err) {
      setPatientError(err.message || "Unable to save patient.");
    } finally {
      setPatientLoading(false);
    }
  }

  function editPatient(patient) {
    setEditingPatientId(patient._id);
    setPatientForm({
      name: patient.name || "", age: patient.age ?? 35, gender: patient.gender || "Other",
      phone: patient.phone || "", email: patient.email || "", bmi: patient.bmi ?? 24,
      glucose: patient.glucose ?? 100, systolic_bp: patient.systolic_bp ?? 120,
      heart_rate: patient.heart_rate ?? 72, activity_hours: patient.activity_hours ?? 3
    });
    setPatientMessage("");
    setPatientError("");
    window.scrollTo({ top: document.getElementById("patient-management")?.offsetTop || 0, behavior: "smooth" });
  }

  async function deletePatient(patientId) {
    if (!window.confirm("Delete this patient record? This cannot be undone.")) return;
    const token = localStorage.getItem("healthcare_token");
    try {
      const response = await fetch(`${API}/patients/${patientId}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Unable to delete patient.");
      setPatientMessage(data.message || "Patient deleted.");
      await loadPatients();
    } catch (err) {
      setPatientError(err.message || "Unable to delete patient.");
    }
  }

  function usePatientForPrediction(patient) {
    setForm({
      age: patient.age, bmi: patient.bmi, glucose: patient.glucose,
      systolic_bp: patient.systolic_bp, heart_rate: patient.heart_rate,
      activity_hours: patient.activity_hours
    });
    setPatientMessage(`${patient.name}'s health values copied into the prediction form.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAuthChange(event) {
    const { name, value } = event.target;
    setAuthForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password;
    const name = authForm.name.trim();

    if (!email || !password || (authMode === "register" && !name)) {
      setAuthError("Please fill in all required fields.");
      setAuthLoading(false);
      return;
    }

    if (authMode === "register" && password.length < 6) {
      setAuthError("Password must contain at least 6 characters.");
      setAuthLoading(false);
      return;
    }

    try {
      const endpoint = authMode === "register" ? "register" : "login";
      const payload = authMode === "register"
        ? { name, email, password }
        : { email, password };

      const response = await fetch(`${API}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || `Request failed (${response.status}).`);
      }

      if (authMode === "register") {
        setAuthMode("login");
        setAuthForm({ name: "", email, password: "" });
        setAuthError("Registration successful. Please log in with your account.");
      } else {
        if (!data.token || !data.user) {
          throw new Error("Login response did not include a token and user. Check the Node.js login API.");
        }

        localStorage.setItem("healthcare_token", data.token);
        localStorage.setItem("healthcare_user", JSON.stringify(data.user));
        setUser(data.user);
        setAuthForm({ name: "", email: "", password: "" });
        setAuthError("");
      }
    } catch (err) {
      setAuthError(
        err.message || "Unable to connect to the authentication server. Check that Node.js is running on port 3000."
      );
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("healthcare_token");
    localStorage.removeItem("healthcare_user");
    setUser(null);
    setAuthForm({ name: "", email: "", password: "" });
    setAuthError("");
    setResult(null);
    setHistory([]);
    setAuthMode("login");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value === "" ? "" : Number(value),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      for (const field of fields) {
        const value = form[field.name];

        if (
          value === "" ||
          !Number.isFinite(value) ||
          value < field.min ||
          value > field.max
        ) {
          throw new Error(
            `Please enter a valid ${field.label} between ${field.min} and ${field.max}.`
          );
        }
      }

      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg ||
          data.error ||
          "Prediction request failed."
        );
      }

      setResult(data);

      await loadHistory();
      await checkHealth();
    } catch (err) {
      setError(
        err.message ||
        "Unable to generate prediction. Check your backend servers."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setResult(null);
    setError("");
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date unavailable";
    }

    return parsed.toLocaleString();
  }

  // Create a downloadable PDF using the currently displayed prediction and inputs.
  function downloadPredictionReport() {
    if (!result) return;

    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const left = 18;
    const right = pageWidth - 18;
    let y = 22;

    pdf.setFillColor(20, 139, 145);
    pdf.rect(0, 0, pageWidth, 34, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(19);
    pdf.text("Intelligent Healthcare", left, 16);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.text("DEMONSTRATION PREDICTION REPORT", left, 24);

    y = 46;
    pdf.setTextColor(35, 48, 58);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.text("Prediction Summary", left, y);
    y += 10;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    const rows = [
      ["Generated for", user?.name || "Project user"],
      ["Email", user?.email || "Not available"],
      ["Prediction result", String(result.prediction ?? "Not available")],
      ["Model probability", `${result.probability ?? "—"}%`],
      ["Generated at", formatDate(result.created_at || new Date().toISOString())],
    ];

    rows.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, left, y);
      pdf.setFont("helvetica", "normal");
      const wrapped = pdf.splitTextToSize(String(value), right - 62);
      pdf.text(wrapped, left + 62, y);
      y += Math.max(8, wrapped.length * 5);
    });

    y += 5;
    pdf.setDrawColor(210, 220, 225);
    pdf.line(left, y, right, y);
    y += 10;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.text("Input Measurements", left, y);
    y += 9;

    const measurements = [
      ["Age", `${form.age} years`],
      ["BMI", String(form.bmi)],
      ["Glucose", `${form.glucose} mg/dL`],
      ["Systolic blood pressure", `${form.systolic_bp} mmHg`],
      ["Heart rate", `${form.heart_rate} bpm`],
      ["Activity", `${form.activity_hours} hours/week`],
    ];

    pdf.setFontSize(10);
    measurements.forEach(([label, value]) => {
      pdf.setFont("helvetica", "normal");
      pdf.text(label, left, y);
      pdf.text(value, right, y, { align: "right" });
      y += 8;
    });

    y += 7;
    pdf.setFillColor(255, 244, 224);
    pdf.roundedRect(left, y, right - left, 31, 2, 2, "F");
    pdf.setTextColor(110, 75, 25);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text("Important educational disclaimer", left + 4, y + 7);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8.5);
    const disclaimer = "This project uses generated synthetic data and is not clinically validated. This prediction is for educational demonstration only and must not be used for diagnosis, screening, treatment, or healthcare decisions.";
    pdf.text(pdf.splitTextToSize(disclaimer, right - left - 8), left + 4, y + 14);

    pdf.setTextColor(120, 130, 138);
    pdf.setFontSize(8);
    pdf.text("Intelligent Healthcare · Student software engineering demonstration", left, 286);

    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    pdf.save(`healthcare-prediction-report-${stamp}.pdf`);
  }

  // Dashboard analytics are calculated from the patient records and the
  // recent prediction history already loaded from the API.
  const averageOf = (items, key) => {
    const values = items.map((item) => Number(item[key])).filter(Number.isFinite);
    if (!values.length) return "—";
    return (values.reduce((total, value) => total + value, 0) / values.length).toFixed(1);
  };

  const predictionCounts = history.reduce((counts, item) => {
    const label = String(item.prediction || "Unlabelled");
    counts[label] = (counts[label] || 0) + 1;
    return counts;
  }, {});
  const predictionBreakdown = Object.entries(predictionCounts).sort((a, b) => b[1] - a[1]);
  const maxPredictionCount = Math.max(1, ...predictionBreakdown.map(([, count]) => count));

  const ageGroups = [
    { label: "18–29", min: 18, max: 29 },
    { label: "30–44", min: 30, max: 44 },
    { label: "45–59", min: 45, max: 59 },
    { label: "60+", min: 60, max: 100 },
  ].map((group) => ({
    ...group,
    count: patients.filter((patient) => Number(patient.age) >= group.min && Number(patient.age) <= group.max).length,
  }));
  const maxAgeGroupCount = Math.max(1, ...ageGroups.map((group) => group.count));

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-brand-icon">✚</div>
          <p className="eyebrow">FULL-STACK MACHINE LEARNING DEMO</p>
          <h1>Intelligent Healthcare</h1>
          <p className="auth-subtitle">
            {authMode === "login"
              ? "Sign in to continue to your healthcare dashboard."
              : "Create an account to access your healthcare dashboard."}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={authMode === "login" ? "auth-tab active" : "auth-tab"}
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
            >
              Login
            </button>
            <button
              type="button"
              className={authMode === "register" ? "auth-tab active" : "auth-tab"}
              onClick={() => { setAuthMode("register"); setAuthError(""); }}
            >
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === "register" && (
              <label className="field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={authForm.name}
                  onChange={handleAuthChange}
                  required
                  minLength={2}
                />
              </label>
            )}

            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={authForm.email}
                onChange={handleAuthChange}
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={authForm.password}
                onChange={handleAuthChange}
                required
                minLength={6}
              />
            </label>

            {authError && (
              <div className={authError.toLowerCase().includes("successful") ? "success-message" : "error-message"}>
                {authError}
              </div>
            )}

            <button className="primary-button auth-submit" type="submit" disabled={authLoading}>
              {authLoading
                ? "Please wait..."
                : authMode === "register" ? "Create Account" : "Login"}
            </button>
          </form>

          <p className="auth-footnote">
            Educational demonstration only. Do not enter real patient information.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app">

      {/* HEADER */}
      <header className="top-header">
        <div className="brand">
          <div className="brand-icon">✚</div>

          <div>
            <p className="eyebrow">
              FULL-STACK MACHINE LEARNING DEMO
            </p>

            <h1>Intelligent Healthcare</h1>

            <p className="subtitle">
              Python · TensorFlow · React · MongoDB
            </p>
          </div>
        </div>

        <div className="connection-status">
          <span className={apiOnline ? "dot online" : "dot offline"}></span>
          API {apiOnline ? "Online" : "Offline"}

          <span className="status-divider">|</span>

          <span className={mongoConnected ? "dot online" : "dot offline"}></span>
          MongoDB {mongoConnected ? "Connected" : "Disconnected"}
        </div>

        <div className="user-actions">
          <span className="welcome-user">Welcome, {user.name}</span>
          <button className="logout-button" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* DISCLAIMER */}
      <section className="notice">
        <strong>Educational demo only.</strong>
        This model is trained on generated synthetic data, not real patient
        records. It is not clinically validated and must not be used for
        diagnosis, screening, treatment, or healthcare decisions.
      </section>

      {/* MAIN INPUT AND OUTPUT */}
      <section className="main-grid">

        {/* INPUT PANEL */}
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">INPUT</p>
              <h2>Demo Profile</h2>
            </div>

            <span className="feature-badge">6 Features</span>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="input-grid">
              {fields.map((field) => (
                <label className="field" key={field.name}>
                  <span>{field.label}</span>

                  <input
                    type="number"
                    name={field.name}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={form[field.name]}
                    onChange={handleChange}
                    required
                  />
                </label>
              ))}
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-actions">
              <button
                className="primary-button"
                type="submit"
                disabled={loading || !apiOnline}
              >
                {loading
                  ? "Generating Prediction..."
                  : "Run Demo Prediction"}
              </button>

              <button
                className="reset-button"
                type="button"
                onClick={resetForm}
              >
                Reset
              </button>
            </div>

            {!apiOnline && (
              <p className="muted">
                Start the backend services to enable predictions.
              </p>
            )}
          </form>
        </div>

        {/* RESULT PANEL */}
        <div className="panel result-panel">
          <p className="eyebrow">MODEL OUTPUT</p>
          <h2>Prediction Result</h2>

          {!result && !loading && (
            <div className="empty-state">
              <div className="empty-icon">✚</div>
              <h3>No prediction yet</h3>
              <p>
                Enter the six features and click Run Demo Prediction.
              </p>
            </div>
          )}

          {loading && (
            <div className="empty-state">
              <div className="loader"></div>
              <p>Running TensorFlow model...</p>
            </div>
          )}

          {result && !loading && (
            <div className="result-content">
              <span className="result-badge">
                Synthetic Model Output
              </span>

              <h3>{result.prediction}</h3>

              <div className="probability">
                <span>Model Probability</span>
                <strong>{result.probability}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(result.probability) || 0)
                    )}%`,
                  }}
                ></div>
              </div>

              <p className="result-date">
                Generated: {formatDate(result.created_at)}
              </p>

              <p className="disclaimer">
                {result.disclaimer}
              </p>

              <button
                className="primary-button"
                type="button"
                onClick={downloadPredictionReport}
                style={{ marginTop: "16px", width: "100%" }}
              >
                Download PDF Report
              </button>
            </div>
          )}
        </div>
      </section>

      {/* DASHBOARD STATISTICS */}
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h2>User Dashboard</h2>
          </div>
        </div>

        <div className="dashboard-cards">

          <div className="stat-card">
            <span>Total Saved Predictions</span>
            <h3>{history.length}</h3>
            <p>MongoDB history records loaded</p>
          </div>

          <div className="stat-card">
            <span>Model Status</span>
            <h3>{apiOnline ? "Online" : "Offline"}</h3>
            <p>Python API connection</p>
          </div>

          <div className="stat-card">
            <span>Database Status</span>
            <h3>{mongoConnected ? "Connected" : "Offline"}</h3>
            <p>MongoDB connection</p>
          </div>

          <div className="stat-card">
            <span>Model Technology</span>
            <h3>TensorFlow</h3>
            <p>Neural network demonstration</p>
          </div>

        </div>
      </section>

      {/* DASHBOARD ANALYTICS */}
      <section className="dashboard-section" style={{ marginTop: "24px" }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">DATA INSIGHTS</p>
            <h2>Dashboard Analytics</h2>
            <p className="muted">Live summaries from saved demonstration patients and recent predictions.</p>
          </div>
        </div>

        <div className="dashboard-cards">
          <div className="stat-card">
            <span>Total Patients</span>
            <h3>{patients.length}</h3>
            <p>Saved patient records</p>
          </div>
          <div className="stat-card">
            <span>Recent Predictions</span>
            <h3>{history.length}</h3>
            <p>Records currently loaded (up to 20)</p>
          </div>
          <div className="stat-card">
            <span>Average BMI</span>
            <h3>{averageOf(patients, "bmi")}</h3>
            <p>Across saved patients</p>
          </div>
          <div className="stat-card">
            <span>Average Glucose</span>
            <h3>{averageOf(patients, "glucose")}</h3>
            <p>mg/dL · saved patient values</p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px", marginTop: "18px" }}>
          <div className="panel" style={{ padding: "20px", minWidth: 0 }}>
            <p className="eyebrow">MODEL OUTPUTS</p>
            <h3 style={{ marginTop: 0 }}>Prediction Distribution</h3>
            <DonutChart
              items={predictionBreakdown.map(([label, count]) => ({ label, value: count }))}
              emptyMessage="Generate a prediction to see the pie chart."
            />
            <p className="muted" style={{ fontSize: "12px", marginTop: "10px" }}>Distribution of the recent prediction history loaded by this demo.</p>
          </div>

          <div className="panel" style={{ padding: "20px", minWidth: 0 }}>
            <p className="eyebrow">PATIENT DEMOGRAPHICS</p>
            <h3 style={{ marginTop: 0 }}>Age Group Distribution</h3>
            {patients.length === 0 ? (
              <p className="muted">Add a demonstration patient to see the bar chart.</p>
            ) : (
              <VerticalBarChart
                items={ageGroups.map((group) => ({ label: group.label, value: group.count }))}
                color="#5478b8"
              />
            )}
            <p className="muted" style={{ fontSize: "12px", marginTop: "8px" }}>Number of saved patients in each age group.</p>
          </div>
        </div>

        <div className="panel" style={{ padding: "20px", marginTop: "18px" }}>
          <p className="eyebrow">HEALTH MEASUREMENTS</p>
          <h3 style={{ marginTop: 0 }}>Average Patient Metrics</h3>
          {patients.length === 0 ? (
            <p className="muted">Patient metrics will appear after you save demonstration records.</p>
          ) : (
            <>
              <VerticalBarChart
                items={[
                  { label: "BMI", value: Number(averageOf(patients, "bmi")) },
                  { label: "Glucose", value: Number(averageOf(patients, "glucose")) },
                  { label: "Systolic BP", value: Number(averageOf(patients, "systolic_bp")) },
                  { label: "Heart rate", value: Number(averageOf(patients, "heart_rate")) },
                ]}
                color="#168b91"
              />
              <div className="dashboard-cards" style={{ marginTop: "10px" }}>
                <div className="stat-card"><span>Average BMI</span><h3>{averageOf(patients, "bmi")}</h3><p>saved patient values</p></div>
                <div className="stat-card"><span>Average Glucose</span><h3>{averageOf(patients, "glucose")}</h3><p>mg/dL</p></div>
                <div className="stat-card"><span>Average Systolic BP</span><h3>{averageOf(patients, "systolic_bp")}</h3><p>mmHg</p></div>
                <div className="stat-card"><span>Average Heart Rate</span><h3>{averageOf(patients, "heart_rate")}</h3><p>bpm</p></div>
                <div className="stat-card"><span>Average Activity</span><h3>{averageOf(patients, "activity_hours")}</h3><p>hours/week</p></div>
              </div>
            </>
          )}
        </div>

      </section>

      {/* PATIENT MANAGEMENT */}
      <section className="panel history-panel" id="patient-management" style={{ marginTop: "24px" }}>
        <div className="panel-heading">
          <div>
            <p className="eyebrow">MONGODB · USER-SCOPED RECORDS</p>
            <h2>Patient Management</h2>
            <p className="muted">Manage demonstration records and reuse their health inputs for a prediction.</p>
          </div>
          <button className="reset-button" type="button" onClick={loadPatients} disabled={patientLoading}>Refresh Patients</button>
        </div>

        {patientError && <div className="error-message" role="alert">{patientError}</div>}
        {patientMessage && <div className="success-message" role="status">{patientMessage}</div>}

        <form onSubmit={savePatient}>
          <div className="input-grid">
            <label className="field"><span>Patient name</span><input name="name" value={patientForm.name} onChange={handlePatientChange} required minLength={2} placeholder="Full name" /></label>
            <label className="field"><span>Age</span><input name="age" type="number" min="18" max="100" value={patientForm.age} onChange={handlePatientChange} required /></label>
            <label className="field"><span>Gender</span><select name="gender" value={patientForm.gender} onChange={handlePatientChange}><option>Male</option><option>Female</option><option>Other</option></select></label>
            <label className="field"><span>Phone</span><input name="phone" value={patientForm.phone} onChange={handlePatientChange} placeholder="Optional" /></label>
            <label className="field"><span>Email</span><input name="email" type="email" value={patientForm.email} onChange={handlePatientChange} placeholder="Optional" /></label>
            <label className="field"><span>BMI</span><input name="bmi" type="number" min="10" max="70" step="0.1" value={patientForm.bmi} onChange={handlePatientChange} required /></label>
            <label className="field"><span>Glucose (mg/dL)</span><input name="glucose" type="number" min="40" max="500" value={patientForm.glucose} onChange={handlePatientChange} required /></label>
            <label className="field"><span>Systolic BP (mmHg)</span><input name="systolic_bp" type="number" min="60" max="260" value={patientForm.systolic_bp} onChange={handlePatientChange} required /></label>
            <label className="field"><span>Heart rate (bpm)</span><input name="heart_rate" type="number" min="30" max="220" value={patientForm.heart_rate} onChange={handlePatientChange} required /></label>
            <label className="field"><span>Activity (hours/week)</span><input name="activity_hours" type="number" min="0" max="24" step="0.5" value={patientForm.activity_hours} onChange={handlePatientChange} required /></label>
          </div>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={patientLoading}>{patientLoading ? "Saving..." : editingPatientId ? "Update Patient" : "Add Patient"}</button>
            {editingPatientId && <button className="reset-button" type="button" onClick={resetPatientForm}>Cancel Edit</button>}
          </div>
        </form>

        <div className="panel-heading" style={{ marginTop: "28px" }}>
          <div><p className="eyebrow">SAVED RECORDS</p><h2>Patient List ({patients.length})</h2></div>
          <input aria-label="Search patients" placeholder="Search by patient name..." value={patientSearch} onChange={(event) => setPatientSearch(event.target.value)} style={{ maxWidth: "280px" }} />
        </div>
        {patientLoading && patients.length === 0 && <p className="muted">Loading patient records...</p>}
        {!patientLoading && patients.length === 0 && <p className="muted">No patient records yet. Add your first demonstration patient above.</p>}
        {patients.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Name</th><th>Age</th><th>Gender</th><th>BMI</th><th>Glucose</th><th>Actions</th></tr></thead>
              <tbody>
                {patients.filter((patient) => patient.name.toLowerCase().includes(patientSearch.toLowerCase())).map((patient) => (
                  <tr key={patient._id}>
                    <td>{patient.name}</td><td>{patient.age}</td><td>{patient.gender}</td><td>{patient.bmi}</td><td>{patient.glucose}</td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        <button className="reset-button" type="button" onClick={() => usePatientForPrediction(patient)}>Use for Prediction</button>
                        <button className="reset-button" type="button" onClick={() => editPatient(patient)}>Edit</button>
                        <button className="reset-button" type="button" onClick={() => deletePatient(patient._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* HISTORY */}
      <section className="panel history-panel">

        <div className="panel-heading">
          <div>
            <p className="eyebrow">MONGODB</p>
            <h2>Recent Demo History</h2>
          </div>

          <button
            className="reset-button"
            onClick={loadHistory}
            type="button"
          >
            Refresh
          </button>
        </div>

        {!mongoConnected && (
          <p className="muted">
            {historyMessage ||
              "MongoDB is disconnected. Saved history is unavailable."}
          </p>
        )}

        {mongoConnected && history.length === 0 && (
          <p className="muted">
            {historyMessage || "No saved predictions yet."}
          </p>
        )}

        {history.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Prediction</th>
                  <th>Probability</th>
                  <th>Age</th>
                  <th>BMI</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item, index) => (
                  <tr key={item.created_at || index}>
                    <td>{item.prediction}</td>
                    <td>{item.probability}%</td>
                    <td>{item.input?.age ?? "-"}</td>
                    <td>{item.input?.bmi ?? "-"}</td>
                    <td>{formatDate(item.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      <footer>
        Built as a student software engineering demonstration.
        Not for medical use.
      </footer>

    </main>
  );
}

export default App;
