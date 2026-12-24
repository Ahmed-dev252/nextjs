export const TASK_STATUSES = ["todo", "progress", "done"] as const;
export const TASK_TAGS = ["Planning", "Research", "Design", "Development"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskInput = {
  title?: string;
  description?: string;
  status?: TaskStatus;
  tag?: (typeof TASK_TAGS)[number];
  due?: string;
};

export function validateTaskInput(value: unknown): { data?: TaskInput; error?: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { error: "A task object is required" };
  }
  const body = value as Record<string, unknown>;
  const data: TaskInput = {};

  if ("title" in body) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 120) {
      return { error: "Title must be between 1 and 120 characters" };
    }
    data.title = body.title.trim();
  }
  if ("description" in body) {
    if (typeof body.description !== "string" || body.description.length > 2000) {
      return { error: "Description must be 2,000 characters or fewer" };
    }
    data.description = body.description.trim();
  }
  if ("status" in body) {
    if (typeof body.status !== "string" || !TASK_STATUSES.includes(body.status as TaskStatus)) {
      return { error: "Status must be todo, progress, or done" };
    }
    data.status = body.status as TaskStatus;
  }
  if ("tag" in body) {
    if (typeof body.tag !== "string" || !TASK_TAGS.includes(body.tag as (typeof TASK_TAGS)[number])) {
      return { error: "Choose a valid task category" };
    }
    data.tag = body.tag as (typeof TASK_TAGS)[number];
  }
  if ("due" in body) {
    if (typeof body.due !== "string" || body.due.length > 80) {
      return { error: "Due date must be 80 characters or fewer" };
    }
    data.due = body.due.trim();
  }
  return { data };
}
