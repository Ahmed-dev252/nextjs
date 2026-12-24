import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
  const { name, email, password } = body as Record<string, unknown>;
  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || !name.trim() || !email.trim() || password.length < 8 || password.length > 72) return NextResponse.json({ error: "Enter a name and email, and use a password between 8 and 72 characters" }, { status: 400 });
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (name.trim().length > 80) return NextResponse.json({ error: "Name must be 80 characters or fewer" }, { status: 400 });
  if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
  const user = await prisma.user.create({ data: { name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 10) } });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } }, { status: 201 }); response.cookies.set("taskflow-session", await createSession(user.id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 7, path: "/" }); return response;
}
