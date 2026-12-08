
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const port = 3000;
const pythonApi = process.env.PYTHON_API_URL || 'http://localhost:8000';

app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// MongoDB Connection
mongoose.connect(
  process.env.MONGO_URL || 'mongodb://mongo:27017/healthcare_demo'
)
.then(() => console.log('MongoDB Connected Successfully'))
.catch((error) => console.error('MongoDB Connection Error:', error));

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// Patient Schema
const patientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: { type: String, required: true, trim: true, minlength: 2 },
  age: { type: Number, required: true, min: 18, max: 100 },
  gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
  phone: { type: String, trim: true, default: '' },
  email: { type: String, trim: true, lowercase: true, default: '' },
  bmi: { type: Number, required: true, min: 10, max: 70 },
  glucose: { type: Number, required: true, min: 40, max: 500 },
  systolic_bp: { type: Number, required: true, min: 60, max: 260 },
  heart_rate: { type: Number, required: true, min: 30, max: 220 },
  activity_hours: { type: Number, required: true, min: 0, max: 24 }
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ message: 'Please log in first.' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: 'JWT_SECRET is not configured on the server.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      message: 'Invalid or expired login session.'
    });
  }
}

// User Registration API
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must contain at least 6 characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    }).save();

    res.status(201).json({ message: 'Registration successful' });
  } catch (error) {
    res.status(500).json({
      message: 'Registration failed',
      error: error.message
    });
  }
});

// User Login API
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.trim().toLowerCase()
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password || '', user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'JWT_SECRET is not configured on the server.'
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Login failed',
      error: error.message
    });
  }
});

// PATIENT MANAGEMENT APIs

// Get all patients belonging to logged-in user
app.get('/api/patients', authenticateToken, async (req, res) => {
  try {
    const patients = await Patient.find({
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.json(patients);
  } catch (error) {
    res.status(500).json({
      message: 'Unable to load patients.',
      error: error.message
    });
  }
});

// Add a new patient
app.post('/api/patients', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.create({
      ...req.body,
      userId: req.userId
    });

    res.status(201).json({
      message: 'Patient added successfully.',
      patient
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Unable to add patient.'
    });
  }
});

// Update patient
app.put('/api/patients/:id', authenticateToken, async (req, res) => {
  try {
    const allowed = [
      'name',
      'age',
      'gender',
      'phone',
      'email',
      'bmi',
      'glucose',
      'systolic_bp',
      'heart_rate',
      'activity_hours'
    ];

    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const patient = await Patient.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        message: 'Patient not found.'
      });
    }

    res.json({
      message: 'Patient updated successfully.',
      patient
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Unable to update patient.'
    });
  }
});

// Delete patient
app.delete('/api/patients/:id', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!patient) {
      return res.status(404).json({
        message: 'Patient not found.'
      });
    }

    res.json({
      message: 'Patient deleted successfully.'
    });
  } catch (error) {
    res.status(400).json({
      message: 'Unable to delete patient.'
    });
  }
});

// Forward requests to Python ML API
async function forward(path, options = {}) {
  const response = await fetch(`${pythonApi}${path}`, options);
  const body = await response.text();

  return {
    status: response.status,
    body,
    contentType:
      response.headers.get('content-type') || 'application/json'
  };
}

// Health API
app.get('/api/health', async (_req, res) => {
  try {
    const result = await forward('/api/health');

    res.status(result.status)
      .type(result.contentType)
      .send(result.body);
  } catch {
    res.status(502).json({
      error: 'Python ML service is unavailable'
    });
  }
});

// Prediction API
app.post('/api/predict', async (req, res) => {
  try {
    const result = await forward('/api/predict', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req.body)
    });

    res.status(result.status)
      .type(result.contentType)
      .send(result.body);
  } catch {
    res.status(502).json({
      error: 'Python ML service is unavailable'
    });
  }
});

// History API
app.get('/api/history', async (req, res) => {
  try {
    const query = new URLSearchParams(req.query).toString();

    const result = await forward(
      `/api/history${query ? `?${query}` : ''}`
    );

    res.status(result.status)
      .type(result.contentType)
      .send(result.body);
  } catch {
    res.status(502).json({
      error: 'Python ML service is unavailable'
    });
  }
});

// Start Node.js Server
app.listen(port, '0.0.0.0', () => {
  console.log(`Node.js API gateway listening on port ${port}`);
});
