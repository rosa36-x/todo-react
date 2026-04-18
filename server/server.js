// REST backend for the To-Do app (Node + Express + MongoDB)

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require("bcrypt");
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ----------------------
// CONNECT TO MONGODB
// ----------------------
const MONGO_URL = "mongodb://localhost:27017/todoapp";
mongoose.connect(MONGO_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB error:", err));

// ----------------------
// USER MODEL (now includes streak info)
// ----------------------
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  streak: { type: Number, default: 0 },           // current streak count
  lastStreakDate: { type: String, default: null } // YYYY-MM-DD when streak last incremented
});

const User = mongoose.model("User", userSchema);

// ----------------------
// TASK MODEL
// ----------------------
const taskSchema = new mongoose.Schema({
  id: { type: String, required: true },   // nanoid
  title: { type: String, default: "Untitled" },
  completed: { type: Boolean, default: false },
  date: { type: String, required: true },  // YYYY-MM-DD
  user: { type: String, required: true }   // username
});

const Task = mongoose.model("Task", taskSchema);

// ----------------------
// Helpers: date utilities & updateStreak
// ----------------------
function isoDate(d = new Date()) { return d.toISOString().slice(0,10); }
function dateMinusDays(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() - days);
  return isoDate(d);
}

/**
 * updateStreak(user) - Option A logic:
 * - If user has at least 1 completed task for today and lastStreakDate !== today:
 *     - if lastStreakDate === yesterday -> streak++
 *     - else streak = 1
 *     - set lastStreakDate = today
 * - Otherwise do nothing (we don't decrement here; GET /streak will reset if user missed days)
 */
async function updateStreakForUser(username) {
  if (!username) return;
  const today = isoDate();
  const yesterday = dateMinusDays(today, 1);

  const user = await User.findOne({ username });
  if (!user) return;

  const completedCountToday = await Task.countDocuments({ user: username, date: today, completed: true });

  if (completedCountToday >= 1) {
    // If already recorded today, nothing to do
    if (user.lastStreakDate === today) return;

    // If last streak was exactly yesterday -> increment, else set to 1
    if (user.lastStreakDate === yesterday) {
      user.streak = (user.streak || 0) + 1;
    } else {
      user.streak = 1;
    }
    user.lastStreakDate = today;
    await user.save();
  }
  // if zero completed tasks today -> don't change here (GET /streak handles reset if day missed)
}

// ----------------------
// AUTH ROUTES
// ----------------------

// REGISTER
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ error: "username and password required" });

  const exists = await User.findOne({ username });
  if (exists) return res.json({ error: "Username already taken" });

  const hashed = await bcrypt.hash(password, 10);
  await User.create({ username, password: hashed });

  res.json({ success: true });
});

// LOGIN
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ error: "username and password required" });

  const user = await User.findOne({ username });
  if (!user) return res.json({ error: "User not found" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.json({ error: "Wrong password" });

  // return username and basic streak info (optional)
  res.json({ username, streak: user.streak || 0, lastStreakDate: user.lastStreakDate || null });
});

// GET current streak (and reset if user missed yesterday)
app.get('/streak', async (req, res) => {
  const username = req.query.user;
  if (!username) return res.json({ streak: 0, lastStreakDate: null });

  const user = await User.findOne({ username });
  if (!user) return res.json({ streak: 0, lastStreakDate: null });

  const today = isoDate();
  const yesterday = dateMinusDays(today, 1);

  // If lastStreakDate is null -> keep streak as 0
  // If lastStreakDate is before yesterday => user missed a day -> reset streak
  if (user.lastStreakDate && user.lastStreakDate < yesterday) {
    user.streak = 0;
    user.lastStreakDate = null;
    await user.save();
  }

  res.json({ streak: user.streak || 0, lastStreakDate: user.lastStreakDate || null });
});

// ----------------------
// TASK ROUTES (per-user)
// ----------------------

// GET /tasks?date=YYYY-MM-DD&user=username
app.get('/tasks', async (req, res) => {
  const date = req.query.date || isoDate();
  const user = req.query.user;

  if (!user) return res.json([]);

  const tasks = await Task.find({ date, user }).lean();
  res.json(tasks);
});

// POST /tasks  { title, date, user }
app.post('/tasks', async (req, res) => {
  const { title = "Untitled", date, user } = req.body;
  if (!user) return res.json({ error: "No user provided" });

  const d = date || isoDate();

  const task = await Task.create({
    id: nanoid(),
    title,
    completed: false,
    date: d,
    user
  });

  // after creating a task, update streak for that user (in case they immediately complete one)
  await updateStreakForUser(user).catch(console.error);

  res.status(201).json(task);
});

// PATCH /tasks/:id  { title?, completed?, user }
app.patch('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  const { title, completed, user } = req.body;
  if (!user) return res.status(400).json({ error: "No user provided" });

  const updated = await Task.findOneAndUpdate(
    { id, user },
    { $set: { ...(title !== undefined && { title }), ...(completed !== undefined && { completed }) } },
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: "Not found" });

  // after updating a task (eg. marking completed) update streak
  await updateStreakForUser(user).catch(console.error);

  res.json(updated);
});

// DELETE /tasks/:id?user=username
app.delete('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  const user = req.query.user;
  if (!user) return res.status(400).json({ error: "No user provided" });

  const removed = await Task.findOneAndDelete({ id, user });
  if (!removed) return res.status(404).json({ error: "Not found" });

  // after deletion, streak may change (if the deleted task was the only completed one for today)
  await updateStreakForUser(user).catch(console.error);

  res.json(removed);
});

// GET /export?date=YYYY-MM-DD&user=username
app.get('/export', async (req, res) => {
  const date = req.query.date || isoDate();
  const user = req.query.user;

  const tasks = await Task.find({ date, user }).lean();

  const filename = `tasks-${date}.json`;

  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Type", "application/json");

  const readable = require('stream').Readable.from([JSON.stringify(tasks, null, 2)]);
  readable.pipe(res);
});

// ----------------------
// START SERVER
// ----------------------
const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
