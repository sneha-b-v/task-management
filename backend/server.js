const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    seedTasks();
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ─── Task Schema & Model ──────────────────────────────────────────────────────
const taskSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: "" },
  status:      { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  priority:    { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  dueDate:     { type: String, default: "" },
  createdAt:   { type: Date, default: Date.now },
});

const Task = mongoose.model("Task", taskSchema);

// ─── Seed Tasks ───────────────────────────────────────────────────────────────
const seedData = [
  { title: "Set up AWS EC2 instances",       description: "Launch backend and frontend EC2 instances on AWS.",          status: "Completed",  priority: "High",   dueDate: "2025-07-01" },
  { title: "Design MongoDB schema",          description: "Plan and create the database schema for the application.",   status: "Completed",  priority: "High",   dueDate: "2025-07-03" },
  { title: "Build REST API with Express",    description: "Create CRUD endpoints for task management.",                 status: "In Progress",priority: "High",   dueDate: "2025-07-10" },
  { title: "Develop React frontend",         description: "Build the task dashboard UI using React and Vite.",          status: "In Progress",priority: "Medium", dueDate: "2025-07-15" },
  { title: "Write project documentation",   description: "Write a clear README with setup and deployment steps.",      status: "Pending",    priority: "Medium", dueDate: "2025-07-20" },
  { title: "Deploy app to EC2",              description: "Deploy backend and frontend to separate AWS EC2 instances.", status: "Pending",    priority: "High",   dueDate: "2025-07-25" },
];

async function seedTasks() {
  const count = await Task.countDocuments();
  if (count === 0) {
    await Task.insertMany(seedData);
    console.log("🌱 Sample tasks seeded successfully");
  } else {
    console.log(`ℹ️  Database already has ${count} tasks — skipping seed`);
  }
}

// ─── Task Routes ──────────────────────────────────────────────────────────────

// GET all tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch tasks", error: err.message });
  }
});

// GET single task by ID
app.get("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch task", error: err.message });
  }
});

// POST create a new task
app.post("/tasks", async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });
    const task = new Task({ title, description, status, priority, dueDate });
    await task.save();
    res.status(201).json({ message: "Task created successfully", task });
  } catch (err) {
    res.status(500).json({ message: "Failed to create task", error: err.message });
  }
});

// PUT update a task by ID
app.put("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task updated successfully", task });
  } catch (err) {
    res.status(500).json({ message: "Failed to update task", error: err.message });
  }
});

// DELETE a task by ID
app.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete task", error: err.message });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
