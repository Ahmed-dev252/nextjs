"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!email || password.length < 8 || password.length > 72) {
      setError("Enter a valid email and a password between 8 and 72 characters.");
      return;
    }
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error || "Unable to sign in."); return; }
    router.push("/");
  }

  return <main className="auth-shell"><section className="auth-card"><div className="brand auth-brand"><span className="brand-mark">✓</span>TaskFlow</div><h1>Welcome back</h1><p className="auth-subtitle">Sign in to continue managing your work.</p><form onSubmit={submit}><div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></div><div className="field"><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required /></div>{error && <p className="form-error">{error}</p>}<button className="primary auth-button">Sign in</button></form><p className="auth-footer">New to TaskFlow? <Link href="/register">Create an account</Link></p></section></main>;
}
