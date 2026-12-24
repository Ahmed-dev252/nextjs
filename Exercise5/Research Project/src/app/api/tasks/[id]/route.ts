import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import { validateTaskInput } from "@/lib/task-validation";
type Context = { params: Promise<{ id: string }> };
export async function GET(_: Request, context: Context) { const userId = await getSessionUserId(); const { id } = await context.params; if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); const task = await prisma.task.findFirst({ where: { id, userId } }); return task ? NextResponse.json(task) : NextResponse.json({ error: "Not found" }, { status: 404 }); }
export async function PUT(request: Request, context: Context) {
  const userId = await getSessionUserId();
  const { id } = await context.params;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  const validation = validateTaskInput(body);
  if (validation.error || !validation.data || Object.keys(validation.data).length === 0) return NextResponse.json({ error: validation.error || "At least one task field is required" }, { status: 400 });
  const exists = await prisma.task.findFirst({ where: { id, userId } });
  if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const task = await prisma.task.update({ where: { id }, data: validation.data });
  return NextResponse.json(task);
}
export async function DELETE(_: Request, context: Context) { const userId = await getSessionUserId(); const { id } = await context.params; if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); const exists = await prisma.task.findFirst({ where: { id, userId } }); if (!exists) return NextResponse.json({ error: "Not found" }, { status: 404 }); await prisma.task.delete({ where: { id } }); return NextResponse.json({ deleted: id }); }
