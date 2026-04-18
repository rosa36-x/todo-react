import React, { useEffect, useState } from "react";

/* ---------- API base ---------- */
const API_BASE = "http://localhost:4000";

/* ---------- Shared styles ---------- */
const styles = {
  appBg: {
    minHeight: "100vh",
    padding: 20,
    background: "linear-gradient(135deg,#081028 0%, #162042 50%, #243155 100%)",
    color: "#f2f2f2",
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    WebkitFontSmoothing: "antialiased",
  },
  container: {
    maxWidth: "100%",
    margin: "0 auto",
    background: "rgba(255,255,255,0.03)",
    borderRadius: 14,
    padding: 20,
    backdropFilter: "blur(8px)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderBottom: "1px solid rgba(255,255,255,0.04)",
    paddingBottom: 14,
    flexWrap: "wrap",
  },
  title: { fontSize: 24, fontWeight: 800, display: "flex", gap: 10, alignItems: "center" },
  subtitle: { color: "#c9d2ee", fontSize: 13 },
  bigButton: {
    padding: "10px 14px",
    borderRadius: 10,
    background: "linear-gradient(90deg,#6a11cb,#2575fc)",
    color: "#fff",
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(37,117,252,0.18)",
  },
  ghostButton: {
    padding: "8px 12px",
    borderRadius: 10,
    background: "rgba(255,255,255,0.03)",
    color: "#f2f2f2",
    border: "1px solid rgba(255,255,255,0.06)",
    cursor: "pointer",
  },
  grid: { display: "grid", gap: 16 },
  todoHeaderRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "none",
    background: "rgba(255,255,255,0.04)",
    color: "#f2f2f2",
    fontSize: 16,
    outline: "none",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.02)",
  },
  taskCard: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.03)",
  },
  smallMuted: { color: "#cbd5f1", fontSize: 13 },
  calendarWrap: { display: "flex", gap: 20, flexWrap: "wrap" },
  dayCell: {
    height: 92,
    borderRadius: 8,
    padding: 8,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    cursor: "pointer",
  },
  dayNum: { fontWeight: 700 },
  dot: (c) => ({ width: 8, height: 8, borderRadius: 99, background: c || "#8ef1a7" }),
};

/* ---------- Utilities ---------- */
function isoDate(d = new Date()) {
  return d.toISOString().slice(0, 10);
}
function daysInMonth(d) {
  const m = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return m.getDate();
}
function formatPretty(d) {
  const dt = new Date(d);
  return dt.toLocaleString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

/* ---------- Auth form ---------- */
function AuthForm({ mode = "login", onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e && e.preventDefault();
    setLoading(true);
    try {
      const url = mode === "login" ? `${API_BASE}/login` : `${API_BASE}/register`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (json.error) alert(json.error);
      else {
        if (mode === "login") {
          localStorage.setItem("user", username);
          onSuccess(username, json.streak || 0);
        } else {
          alert("Account created — now login.");
          document.dispatchEvent(new CustomEvent("navigate", { detail: "login" }));
        }
      }
    } catch (err) {
      alert("Network error");
      console.error(err);
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: "100vh",
      width: "100vw",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      margin: 0,
      padding: 0,
      background: "linear-gradient(135deg,#081028 0%, #162042 50%, #243155 100%)",
      color: "#f2f2f2",
      fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
      overflow: "hidden",
    }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        width: "90vw",
        maxWidth: 1000,
        height: 520,
        background: "rgba(255,255,255,0.04)",
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.65)",
        backdropFilter: "blur(10px)",
      }}>
        {/* LEFT PANEL */}
        <div style={{ padding: "50px 40px" }}>
          <h2 style={{ margin: 0, fontWeight: 900, fontSize: 28 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>

          <p style={{ marginTop: 8, marginBottom: 24, color: "#cbd5f1" }}>
            {mode === "login" ? "Sign in to access your tasks and streaks." : "Register to sync tasks and build your productivity streak."}
          </p>

          <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                border: "none",
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                fontSize: 16,
                outline: "none",
              }}
            />

            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              type="password"
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                border: "none",
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                fontSize: 16,
                outline: "none",
              }}
            />

            <button type="submit" disabled={loading} style={{
              marginTop: 6,
              padding: "12px 0",
              background: "linear-gradient(90deg,#6a11cb,#2575fc)",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 16,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(37,117,252,0.25)",
            }}>
              {mode === "login" ? "Login" : "Register"}
            </button>
          </form>

          <div style={{ marginTop: 18, color: "#cbd5f1", fontSize: 14 }}>
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <a href="#" style={{ color: "#9fb0ff" }} onClick={(e) => { e.preventDefault(); document.dispatchEvent(new CustomEvent("navigate", { detail: "register" })); }}>
                  Register
                </a>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <a href="#" style={{ color: "#9fb0ff" }} onClick={(e) => { e.preventDefault(); document.dispatchEvent(new CustomEvent("navigate", { detail: "login" })); }}>
                  Login
                </a>
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{
          background: "linear-gradient(145deg, rgba(37,117,252,0.28), rgba(106,17,203,0.28))",
          padding: "50px 40px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "100%",
        }}>
          <h2 style={{ fontSize: 32, fontWeight: 900, marginBottom: 12 }}>🚀 Stay Organized</h2>
          <p style={{ fontSize: 16, lineHeight: 1.5, color: "#e0e6ff" }}>
            Manage your tasks, stay focused, and build a daily habit of consistency.
            Your productivity journey starts here.
          </p>
          <div style={{ marginTop: 30, fontSize: 14, opacity: 0.9, borderLeft: "3px solid #9fb0ff", paddingLeft: 16, color: "#d2dbff" }}>
            “Small, consistent actions lead to remarkable results.”<br/>— Anonymous
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Todo view ---------- */
function TodoView({ user, onLogout }) {
  const [date, setDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [newText, setNewText] = useState("");
  const [filter, setFilter] = useState("all");
  const [streak, setStreak] = useState(0);

  const dateKey = isoDate(date);

  useEffect(() => {
    fetchTasks();
    fetchStreak();
  }, [date]);

  async function fetchTasks() {
    try {
      const res = await fetch(`${API_BASE}/tasks?date=${isoDate(date)}&user=${encodeURIComponent(user)}`);
      const json = await res.json();
      setTasks(json || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchStreak() {
    try {
      const res = await fetch(`${API_BASE}/streak?user=${encodeURIComponent(user)}`);
      const json = await res.json();
      setStreak(json.streak || 0);
    } catch (e) {
      console.error(e);
    }
  }

  async function addTask(e) {
  e && e.preventDefault();
  if (!newText.trim()) return;
  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newText.trim(), date: isoDate(date), user }),
    });
    const json = await res.json();
    if (!json.error) {
      setNewText("");
      // Immediately add the new task to state so calendar updates
      setTasks(prev => [...prev, { id: json.id, title: newText.trim(), date: isoDate(date), completed: false }]);
      fetchStreak();
    }
  } catch (e) {
    console.error(e);
  }
}


  async function toggleTask(task) {
    try {
      await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed, user }),
      });
      fetchTasks();
      fetchStreak();
    } catch (e) { console.error(e); }
  }

  async function editTask(task) {
    const val = prompt("Edit task title", task.title);
    if (val == null) return;
    try {
      await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: val, user }),
      });
      fetchTasks();
    } catch (e) { console.error(e); }
  }

  async function deleteTask(task) {
    if (!confirm("Delete this task?")) return;
    try {
      await fetch(`${API_BASE}/tasks/${task.id}?user=${encodeURIComponent(user)}`, { method: "DELETE" });
      fetchTasks();
      fetchStreak();
    } catch (e) { console.error(e); }
  }

  const visible = tasks.filter((t) => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div style={{ ...styles.appBg, padding: 28 }}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <div style={styles.title}>📓 My To-Do Tracker</div>
            <div style={styles.subtitle}>
              {formatPretty(date)} — <span style={{ color: "#9fb0ff" }}>Signed in as {user}</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {streak > 0 && <div style={{ padding: "6px 10px", borderRadius: 999, background: "linear-gradient(90deg,#fddb92,#d1fdff)", color: "#111", fontWeight: 800 }}>🔥 {streak}-Day Streak</div>}
            <button onClick={onLogout} style={styles.ghostButton}>Logout</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {/* LEFT: tasks */}
          <div style={{ flex: 1, minWidth: 300 }}>
            <div style={styles.todoHeaderRow}>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { const d = new Date(date); d.setDate(d.getDate() - 1); setDate(d); }} style={styles.ghostButton}>◀ Prev</button>
                <button onClick={() => { const d = new Date(date); d.setDate(d.getDate() + 1); setDate(d); }} style={styles.ghostButton}>Next ▶</button>
                <button onClick={() => setDate(new Date())} style={styles.ghostButton}>Today</button>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ color: "#cbd5f1" }}>Filter:</div>
                <button onClick={() => setFilter("all")} style={filter==="all"?styles.bigButton:styles.ghostButton}>All</button>
                <button onClick={() => setFilter("pending")} style={filter==="pending"?styles.bigButton:styles.ghostButton}>Pending</button>
                <button onClick={() => setFilter("completed")} style={filter==="completed"?styles.bigButton:styles.ghostButton}>Completed</button>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              {visible.length===0 ? <div style={{ padding: 18, borderRadius: 12, background: "rgba(255,255,255,0.02)", color: "#cbd5f1" }}>No tasks for this day — add one below.</div> :
                visible.map(task=>(
                  <div key={task.id} style={{ ...styles.taskCard, marginTop: 10 }}>
                    <input type="checkbox" checked={task.completed} onChange={()=>toggleTask(task)} />
                    <div style={{ flex: 1, fontSize: 18, color: "#f7f9ff", fontWeight: 700, textDecoration: task.completed ? "line-through" : "none" }}>{task.title}</div>
                    <button onClick={()=>editTask(task)} style={styles.ghostButton}>✏️</button>
                    <button onClick={()=>deleteTask(task)} style={styles.ghostButton}>🗑️</button>
                  </div>
                ))
              }
            </div>

            <form onSubmit={addTask} style={{ marginTop: 18, display: "flex", gap: 8 }}>
              <input style={{ ...styles.input, flex: 1 }} value={newText} onChange={(e)=>setNewText(e.target.value)} placeholder="Add new task..." />
              <button type="submit" style={styles.bigButton}>Add</button>
            </form>
          </div>

          {/* RIGHT: calendar */}
          {/* Calendar on the right */}
          <div style={{ flex: 1, minWidth: 300 }}>
            <div style={styles.calendarWrap}>
              {Array.from({ length: daysInMonth(date) }).map((_, i) => {
                const d = new Date(date.getFullYear(), date.getMonth(), i + 1);
                const dStr = isoDate(d);
                const tasksForDay = tasks.filter(t => t.date === dStr);

                return (
                  <div
                    key={dStr}
                    style={{
                      ...styles.dayCell,
                      background: dStr === dateKey ? "rgba(37,117,252,0.28)" : "rgba(255,255,255,0.02)",
                      border: dStr === dateKey ? "1px solid #2575fc" : "1px solid rgba(255,255,255,0.03)",
                      overflowY: "auto",
                      maxHeight: 120, // limit height so cell doesn’t stretch too much
                    }}
                    onClick={() => setDate(d)}
                  >
                    <div style={styles.dayNum}>{i + 1}</div>

                    {tasksForDay.length > 0 ? (
                      <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 2 }}>
                        {tasksForDay.slice(0, 3).map((t) => (
                          <div
                            key={t.id}
                            style={{
                              fontSize: 10,
                              color: t.completed ? "#a0a0a0" : "#8ef1a7",
                              textDecoration: t.completed ? "line-through" : "none",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                            title={t.title}
                          >
                            • {t.title}
                          </div>
                        ))}
                        {tasksForDay.length > 3 && (
                          <div style={{ fontSize: 9, color: "#cbd5f1", marginTop: 2 }}>+{tasksForDay.length - 3} more</div>
                        )}
                      </div>
                    ) : (
                      <div style={styles.dot()} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ---------- Main App ---------- */
export default function App() {
  const [user, setUser] = useState(localStorage.getItem("user") || null);
  const [mode, setMode] = useState("login");

  useEffect(() => {
    const handler = (e) => setMode(e.detail);
    document.addEventListener("navigate", handler);
    return () => document.removeEventListener("navigate", handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setMode("login");
  };

  if (!user) return <AuthForm mode={mode} onSuccess={(u) => setUser(u)} />;
  return <TodoView user={user} onLogout={handleLogout} />;
}
