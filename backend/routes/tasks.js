const router = require("express").Router();
const mongoose = require("mongoose");
const auth = require("../middleware/auth");
const Task = require("../models/Task");

router.use(auth);

// PRIVACY: every query below filters by `user: req.userId` (taken from the verified JWT).
// A task id belonging to someone else simply matches nothing -> 404.

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(404).json({ message: "Task not found" });

const pick = (body) => {
  const out = {};
  for (const k of ["title", "description", "priority", "dueDate", "completed"]) {
    if (body[k] !== undefined) out[k] = body[k] === "" && k === "dueDate" ? null : body[k];
  }
  return out;
};

// GET /api/tasks?status=pending|completed|overdue|upcoming&priority=&q=
router.get("/", async (req, res) => {
  const { status, priority, q } = req.query;
  const filter = { user: req.userId };
  const now = new Date();

  if (status === "pending") filter.completed = false;
  if (status === "completed") filter.completed = true;
  if (status === "overdue") Object.assign(filter, { completed: false, dueDate: { $lt: now } });
  if (status === "upcoming") Object.assign(filter, { completed: false, dueDate: { $gte: now } });
  if (["low", "medium", "high"].includes(priority)) filter.priority = priority;
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const tasks = await Task.find(filter).sort({ completed: 1, dueDate: 1, createdAt: -1 });
  res.json(tasks);
});

// GET /api/tasks/summary -> counts for the overview cards
router.get("/summary", async (req, res) => {
  const now = new Date();
  const base = { user: req.userId };
  const [pending, completed, overdue, upcoming] = await Promise.all([
    Task.countDocuments({ ...base, completed: false }),
    Task.countDocuments({ ...base, completed: true }),
    Task.countDocuments({ ...base, completed: false, dueDate: { $lt: now } }),
    Task.countDocuments({ ...base, completed: false, dueDate: { $gte: now } }),
  ]);
  res.json({ pending, completed, overdue, upcoming });
});

router.post("/", async (req, res) => {
  const data = pick(req.body);
  if (!data.title || !String(data.title).trim()) return res.status(400).json({ message: "Title is required" });
  const task = await Task.create({ ...data, user: req.userId });
  res.status(201).json(task);
});

router.get("/:id", validId, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
});

// Edit, and also complete/reopen (send { completed: true/false })
router.put("/:id", validId, async (req, res) => {
  const data = pick(req.body);
  if (data.title !== undefined && !String(data.title).trim())
    return res.status(400).json({ message: "Title is required" });
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, data, {
    new: true,
    runValidators: true,
  });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
});

router.delete("/:id", validId, async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
});

module.exports = router;
