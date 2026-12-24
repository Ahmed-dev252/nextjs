import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { validateTaskInput } from "@/lib/task-validation";
export async function GET() { const userId = await getSessionUserId(); if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); return NextResponse.json(await prisma.task.findMany({ where: { userId }, orderBy: { createdAt: "desc" } })); }
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  const validation = validateTaskInput(body);
  if (validation.error || !validation.data?.title) return NextResponse.json({ error: validation.error || "Title is required" }, { status: 400 });
  const task = await prisma.task.create({ data: { title: validation.data.title, description: validation.data.description || "", status: validation.data.status || "todo", tag: validation.data.tag || "Planning", due: validation.data.due || "New", userId } });
  return NextResponse.json(task, { status: 201 });
}
