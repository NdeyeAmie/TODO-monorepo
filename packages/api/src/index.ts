import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import type {
  Todo,
  CreateTodoRequest,
  UpdateTodoRequest,
  ApiResponse,
  ApiError,
} from "@todo/shared";

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// ─── In-memory store ──────────────────────────────────────────────────────────
const todos: Map<string, Todo> = new Map();

// Seed with a couple of examples
const seed: Omit<Todo, "id" | "createdAt" | "updatedAt">[] = [
  { title: "Setup the monorepo", status: "done" },
  { title: "Build the API", description: "Express + TypeScript", status: "in_progress" },
  { title: "Build the frontend", description: "React + Vite", status: "pending" },
];
seed.forEach((t) => {
  const id = uuidv4();
  const now = new Date().toISOString();
  todos.set(id, { ...t, id, createdAt: now, updatedAt: now });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const ok = <T>(res: Response, data: T, message?: string) =>
  res.json({ data, message } satisfies ApiResponse<T>);

const err = (res: Response, statusCode: number, error: string) =>
  res.status(statusCode).json({ error, statusCode } satisfies ApiError);

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /todos
app.get("/todos", (_req, res) => {
  const list = [...todos.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  ok(res, list);
});

// GET /todos/:id
app.get("/todos/:id", (req, res) => {
  const todo = todos.get(req.params.id);
  if (!todo) return err(res, 404, "Todo not found");
  ok(res, todo);
});

// POST /todos
app.post("/todos", (req: Request<{}, {}, CreateTodoRequest>, res) => {
  const { title, description } = req.body;
  if (!title?.trim()) return err(res, 400, "title is required");

  const now = new Date().toISOString();
  const todo: Todo = {
    id: uuidv4(),
    title: title.trim(),
    description,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  todos.set(todo.id, todo);
  res.status(201).json({ data: todo, message: "Todo created" } satisfies ApiResponse<Todo>);
});

// PATCH /todos/:id
app.patch("/todos/:id", (req: Request<{ id: string }, {}, UpdateTodoRequest>, res) => {
  const todo = todos.get(req.params.id);
  if (!todo) return err(res, 404, "Todo not found");

  const { title, description, status } = req.body;
  const updated: Todo = {
    ...todo,
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description }),
    ...(status !== undefined && { status }),
    updatedAt: new Date().toISOString(),
  };
  todos.set(updated.id, updated);
  ok(res, updated, "Todo updated");
});

// DELETE /todos/:id
app.delete("/todos/:id", (req, res) => {
  if (!todos.has(req.params.id)) return err(res, 404, "Todo not found");
  todos.delete(req.params.id);
  ok(res, { id: req.params.id }, "Todo deleted");
});

// ─── Global error handler ────────────────────────────────────────────────────
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  err(res, 500, "Internal server error");
});

app.listen(PORT, () => {
  console.log(` API running at http://localhost:${PORT}`);
});
