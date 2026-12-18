import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

const empty = { title: "", description: "", priority: "medium", dueDate: "" };

// ISO string -> value for <input type="datetime-local"> (local time)
const toInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, completed: 0, overdue: 0, upcoming: 0 });
  const [filters, setFilters] = useState({ status: "", priority: "", q: "" });
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
    try {
      const [list, sum] = await Promise.all([api(`/tasks?${params}`), api("/tasks/summary")]);
      setTasks(list);
      setSummary(sum);
    } catch (err) {
      setError(err.message);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const body = { ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : "" };
    try {
      if (editingId) await api(`/tasks/${editingId}`, { method: "PUT", body });
      else await api("/tasks", { method: "POST", body });
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (t) => {
    await api(`/tasks/${t._id}`, { method: "PUT", body: { completed: !t.completed } });
    load();
  };

  const remove = async (t) => {
    if (!confirm(`Delete "${t.title}"?`)) return;
    await api(`/tasks/${t._id}`, { method: "DELETE" });
    load();
  };

  const edit = (t) => {
    setEditingId(t._id);
    setForm({ title: t.title, description: t.description, priority: t.priority, dueDate: toInput(t.dueDate) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isOverdue = (t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date();
  const setF = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const cards = [
    ["pending", "Pending"],
    ["completed", "Completed"],
    ["overdue", "Overdue"],
    ["upcoming", "Upcoming"],
  ];

  return (
    <>
      <div className="stats">
        {cards.map(([key, label]) => (
          <button
            key={key}
            className={`stat ${key} ${filters.status === key ? "active" : ""}`}
            onClick={() => setFilters({ ...filters, status: filters.status === key ? "" : key })}
          >
            <span>{summary[key]}</span>
            {label}
          </button>
        ))}
      </div>

      <form className="card stack" onSubmit={submit}>
        <h2>{editingId ? "Edit task" : "New task"}</h2>
        {error && <p className="error">{error}</p>}
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="row">
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low priority</option>
            <option value="medium">Medium priority</option>
            <option value="high">High priority</option>
          </select>
          <input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        </div>
        <div className="row">
          <button type="submit">{editingId ? "Save changes" : "Add task"}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="row filters">
        <input name="q" placeholder="🔍 Search tasks" value={filters.q} onChange={setF} />
        <select name="status" value={filters.status} onChange={setF}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
        </select>
        <select name="priority" value={filters.priority} onChange={setF}>
          <option value="">Any priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {tasks.length === 0 && <p className="note">No tasks found.</p>}
      {tasks.map((t) => (
        <div key={t._id} className={`card task ${t.completed ? "done" : ""}`}>
          <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} title="Mark complete / reopen" />
          <div className="grow">
            <h3>{t.title}</h3>
            {t.description && <p>{t.description}</p>}
            <small>
              <span className={`tag ${t.priority}`}>{t.priority}</span>{" "}
              {t.dueDate && (
                <span className={isOverdue(t) ? "overdue-text" : ""}>
                  Due {new Date(t.dueDate).toLocaleString()} {isOverdue(t) && "(overdue)"}
                </span>
              )}
            </small>
          </div>
          <div className="actions">
            <button className="secondary" onClick={() => edit(t)}>Edit</button>
            <button className="danger" onClick={() => remove(t)}>Delete</button>
          </div>
        </div>
      ))}
    </>
  );
}
