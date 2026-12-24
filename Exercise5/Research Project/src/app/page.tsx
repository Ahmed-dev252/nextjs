"use client";

import { DragEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Status = "todo" | "progress" | "done";
type Task = { id: string; title: string; description: string; status: Status; tag: string; due: string };
type Column = { key: Status; label: string; color: string; hint: string };

const columns: Column[] = [
  { key: "todo", label: "To do", color: "#64748b", hint: "Plan your next move" },
  { key: "progress", label: "In progress", color: "#f59e0b", hint: "Work in motion" },
  { key: "done", label: "Completed", color: "#22c55e", hint: "Great work" },
];

export default function Home() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [user, setUser] = useState({ name: "Ahmed Abdinuur", email: "ahmed@example.com" });
  const [today, setToday] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<Status | null>(null);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ title: "", description: "", tag: "Planning" });
  useEffect(() => { const navigate = (event: MouseEvent) => { const link = (event.target as HTMLElement).closest("a"); const target = link?.getAttribute("href"); const routes: Record<string, string> = { "#dashboard": "/", "#tasks": "/tasks", "#activity": "/activity", "#team": "/team" }; if (target && routes[target]) { event.preventDefault(); router.push(routes[target]); } }; document.addEventListener("click", navigate); return () => document.removeEventListener("click", navigate); }, [router]);

  useEffect(() => {
    setToday(new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date()));
    fetch("/api/auth/me").then(async response => {
      if (!response.ok) { router.replace("/login"); return null; }
      return response.json();
    }).then(async session => {
      if (!session) return;
      setUser(session.user);
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Could not load tasks");
      setTasks(await response.json());
    }).catch(() => showMessage("Could not load your workspace")).finally(() => setLoading(false));
  }, [router]);

  const completed = tasks.filter(task => task.status === "done").length;
  const progress = tasks.filter(task => task.status === "progress").length;
  const completionRate = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const greeting = useMemo(() => `Good morning, ${user.name.split(" ")[0]}`, [user.name]);

  function showMessage(message: string) { setToast(message); window.setTimeout(() => setToast(""), 3000); }
  function openNewTask() { setEditing(null); setForm({ title: "", description: "", tag: "Planning" }); setShowModal(true); }
  function openEdit(task: Task) { setEditing(task); setForm({ title: task.title, description: task.description, tag: task.tag }); setShowModal(true); }

  async function saveTask(event: FormEvent) {
    event.preventDefault(); if (!form.title.trim()) return; setSaving(true);
    const response = await fetch(editing ? `/api/tasks/${editing.id}` : "/api/tasks", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, ...(editing ? { status: editing.status, due: editing.due } : {}) }) });
    if (response.ok) { const saved = await response.json(); setTasks(current => editing ? current.map(task => task.id === editing.id ? saved : task) : [saved, ...current]); setShowModal(false); setEditing(null); setForm({ title: "", description: "", tag: "Planning" }); showMessage(editing ? "Task updated" : "Task created"); } else showMessage("Task could not be saved");
    setSaving(false);
  }

  async function changeStatus(id: string, status: Status) {
    const task = tasks.find(item => item.id === id); if (!task || task.status === status) return;
    const updated = { ...task, status, due: status === "done" ? "Completed" : task.due };
    setTasks(current => current.map(item => item.id === id ? updated : item)); setDragId(null); setDragOver(null); setSaving(true);
    const response = await fetch(`/api/tasks/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
    if (!response.ok) { setTasks(current => current.map(item => item.id === id ? task : item)); showMessage("Status update failed"); } else showMessage(`Moved to ${columns.find(column => column.key === status)?.label}`);
    setSaving(false);
  }

  function handleDragStart(event: DragEvent<HTMLElement>, id: string) { setDragId(id); event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", id); }
  function handleDragEnd() { setDragId(null); setDragOver(null); }
  function handleDrop(event: DragEvent<HTMLDivElement>, status: Status) { event.preventDefault(); const id = event.dataTransfer.getData("text/plain") || dragId; setDragId(null); setDragOver(null); if (id) changeStatus(id, status); }
  async function removeTask(id: string) { const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" }); if (response.ok) { setTasks(current => current.filter(task => task.id !== id)); showMessage("Task deleted"); } }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); }

  return <div className="shell">
    <aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}><div className="brand"><span className="brand-mark">✓</span>TaskFlow</div><nav className="nav" aria-label="Main navigation"><a className="active" href="#dashboard" onClick={() => setMenuOpen(false)}>▦ <span>Dashboard</span></a><a href="#tasks" onClick={() => setMenuOpen(false)}>✧ <span>My Tasks</span></a><a href="#activity" onClick={() => setMenuOpen(false)}>□ <span>Activity</span></a><a href="#team" onClick={() => setMenuOpen(false)}>♧ <span>Team</span></a></nav><div className="sidebar-bottom"><div className="user-mini"><span className="avatar">{user.name.slice(0, 2).toUpperCase()}</span><div><strong>{user.name}</strong><span>{user.email}</span></div></div><button className="logout" onClick={logout}>↪ Sign out</button></div></aside>
    <main className="main" id="dashboard"><header className="topbar"><div><p className="eyebrow">{today || "Your workspace"}</p><h1>{greeting} <span aria-hidden="true">👋</span></h1><p className="welcome-copy">Here’s what is happening with your work today.</p></div><div className="top-actions"><button className="menu-toggle" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button><button className="icon-button" aria-label="Notifications">♢</button><button className="primary" onClick={openNewTask}>+ Add task</button></div></header>
      <section className="stats"><div className="stat-card"><div className="stat-label">Total tasks</div><div className="stat-value">{tasks.length}</div><div className="stat-note">All your active work</div></div><div className="stat-card"><div className="stat-label">In progress</div><div className="stat-value">{progress}</div><div className="stat-note amber">Keep moving forward</div></div><div className="stat-card"><div className="stat-label">Completed</div><div className="stat-value">{completed}</div><div className="stat-note">Nice progress today</div></div><div className="stat-card"><div className="stat-label">Completion rate</div><div className="stat-value">{completionRate}%</div><div className="stat-progress"><span style={{ width: `${completionRate}%` }} /></div></div></section>
      <div className="section-heading"><div><h2>My tasks</h2><p className="muted">Drag a card between columns or use its status menu.</p></div>{saving && <span className="saving"><span className="spinner" /> Saving changes</span>}</div>
      <section className="board" id="tasks">{columns.map(column => <div className={`column ${dragOver === column.key ? "drag-target" : ""}`} key={column.key} onDragOver={event => { event.preventDefault(); setDragOver(column.key); }} onDragLeave={() => setDragOver(null)} onDrop={event => handleDrop(event, column.key)}><div className="column-head"><div><div className="column-title"><span className="dot" style={{ background: column.color }} />{column.label}</div><span className="column-hint">{column.hint}</span></div><span className="count">{tasks.filter(task => task.status === column.key).length}</span></div><div className="task-list">{loading ? <div className="skeleton-card" /> : tasks.filter(task => task.status === column.key).map(task => <article className={`task-card ${dragId === task.id ? "is-dragging" : ""}`} key={task.id} draggable onDragStart={event => handleDragStart(event, task.id)} onDragEnd={handleDragEnd} onClick={() => openEdit(task)}><div className="task-card-top"><span className={`tag ${column.key === "done" ? "green" : column.key === "progress" ? "blue" : ""}`}>{task.tag}</span><button className="delete-task" aria-label={`Delete ${task.title}`} onClick={event => { event.stopPropagation(); removeTask(task.id); }}>×</button></div><h3>{task.title}</h3><p>{task.description || "No description added."}</p><div className="task-meta"><span>Due {task.due}</span><select aria-label={`Change status for ${task.title}`} value={task.status} onClick={event => event.stopPropagation()} onChange={event => changeStatus(task.id, event.target.value as Status)}><option value="todo">To do</option><option value="progress">In progress</option><option value="done">Completed</option></select></div></article>)}{!loading && tasks.filter(task => task.status === column.key).length === 0 && <div className="empty-column"><span>+</span><p>Drop tasks here</p></div>}</div></div>)}</section>
      <section className="activity" id="activity"><div className="section-heading"><div><h2>Recent activity</h2><p className="muted">Your latest workspace updates</p></div><span className="activity-live"><i /> Live</span></div><div className="activity-row"><span className="avatar">{user.name.slice(0, 2).toUpperCase()}</span><div><strong>Your task workspace is ready</strong><br /><span>Tasks are saved securely to your account</span></div></div></section><section className="team-anchor" id="team"><strong>Team workspace</strong><span className="muted">Invite teammates and collaborate on tasks.</span></section>
    </main>{showModal && <div className="modal-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && setShowModal(false)}><form className="modal" onSubmit={saveTask}><h2>{editing ? "Edit task" : "Add a new task"}</h2><p className="modal-sub">Capture the next thing you want to accomplish.</p><div className="field"><label htmlFor="title">Task title</label><input id="title" autoFocus value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="e.g. Prepare user interviews" /></div><div className="field"><label htmlFor="description">Description</label><textarea id="description" rows={3} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Add a little context..." /></div><div className="field"><label htmlFor="tag">Category</label><select id="tag" value={form.tag} onChange={event => setForm({ ...form, tag: event.target.value })}><option>Planning</option><option>Research</option><option>Design</option><option>Development</option></select></div><div className="modal-actions"><button type="button" className="secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="primary" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create task"}</button></div></form></div>}{toast && <div className="toast" role="status">✓ {toast}</div>}</div>;
}
