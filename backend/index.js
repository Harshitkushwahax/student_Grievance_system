const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

/* ---------------- DB CONNECTION ---------------- */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* ---------------- STUDENT SCHEMA ---------------- */
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const Student = mongoose.model("Student", studentSchema);

/* ---------------- GRIEVANCE SCHEMA ---------------- */
const grievanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ["Academic", "Hostel", "Transport", "Other"],
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Resolved"],
    default: "Pending",
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Grievance = mongoose.model("Grievance", grievanceSchema);

/* ---------------- AUTH MIDDLEWARE ---------------- */
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

/* ---------------- ROUTES ---------------- */

app.get("/", (req, res) => {
  res.json({ message: "Grievance Backend Running 🚀" });
});

/* -------- AUTH -------- */

// REGISTER
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await Student.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const student = new Student({
      name,
      email,
      password: hashed,
    });

    await student.save();

    res.status(201).json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: student._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* -------- GRIEVANCE APIs -------- */

// CREATE
app.post("/api/grievances", authMiddleware, async (req, res) => {
  try {
    const { title, description, category } = req.body;

    const grievance = new Grievance({
      student: req.user.id,
      title,
      description,
      category,
    });

    await grievance.save();

    res.status(201).json({
      message: "Grievance submitted",
      data: grievance,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL
app.get("/api/grievances", authMiddleware, async (req, res) => {
  try {
    const grievances = await Grievance.find({
      student: req.user.id,
    }).sort({ date: -1 });

    res.json(grievances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 SEARCH (IMPORTANT: placed before :id)
app.get("/api/grievances/search", authMiddleware, async (req, res) => {
  try {
    const { title } = req.query;

    const grievances = await Grievance.find({
      student: req.user.id,
      title: { $regex: title || "", $options: "i" },
    });

    res.json(grievances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET BY ID
app.get("/api/grievances/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!grievance) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(grievance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
app.put("/api/grievances/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const updated = await Grievance.findOneAndUpdate(
      { _id: req.params.id, student: req.user.id },
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ message: "Updated", data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete("/api/grievances/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const deleted = await Grievance.findOneAndDelete({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});