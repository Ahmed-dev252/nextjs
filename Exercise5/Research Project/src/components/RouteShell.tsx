"use client";
import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RouteShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const router = useRouter(); const [user, setUser] = useState({ name: "Ahmed Abdinuur", email: "ahmed@example.com" }); const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { fetch("/api/auth/me").then(async response => { if (!response.ok) { router.replace("/login"); return; } const result = await response.json(); setUser(result.user); }).catch(() => router.replace("/login")); }, [router]);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/login"); }
  return <div className="shell"><aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}><div className="brand"><span className="brand-mark">✓</span>TaskFlow</div><nav className="nav" aria-label="Main navigation"><Link href="/">▦ <span>Dashboard</span></Link><Link className={title === "My Tasks" ? "active" : ""} href="/tasks">✧ <span>My Tasks</span></Link><Link className={title === "Activity" ? "active" : ""} href="/activity">□ <span>Activity</span></Link><Link className={title === "Team" ? "active" : ""} href="/team">♧ <span>Team</span></Link></nav><div className="sidebar-bottom"><div className="user-mini"><span className="avatar">{user.name.slice(0, 2).toUpperCase()}</span><div><strong>{user.name}</strong><span>{user.email}</span></div></div><button className="logout" onClick={logout}>↪ Sign out</button></div></aside><main className="main"><header className="topbar"><div><p className="eyebrow">TaskFlow workspace</p><h1>{title}</h1><p className="welcome-copy">{subtitle}</p></div><div className="top-actions"><button className="menu-toggle" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button></div></header>{children}</main></div>;
}
