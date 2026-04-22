import { useEffect, useRef, useState } from "react";
import type { Todo, TodoStatus } from "@todo/shared";
import { api } from "./api";

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_META: Record<TodoStatus, { label: string; color: string }> = {
  pending:     { label: "À faire",     color: "var(--c-pending)" },
  in_progress: { label: "En cours",    color: "var(--c-progress)" },
  done:        { label: "Terminé",     color: "var(--c-done)" },
};
const STATUSES = Object.keys(STATUS_META) as TodoStatus[];

// ─── App ──────────────────────────────────────────────────────────────────────
export function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch
  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      setTodos(await api.list());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Create
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setCreating(true);
    try {
      const todo = await api.create({ title: input.trim() });
      setTodos((prev) => [todo, ...prev]);
      setInput("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  };

  // Status cycle
  const cycleStatus = async (todo: Todo) => {
    const next = STATUSES[(STATUSES.indexOf(todo.status) + 1) % STATUSES.length];
    try {
      const updated = await api.update(todo.id, { status: next });
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Delete
  const handleDelete = async (id: string) => {
    try {
      await api.remove(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Inline title edit
  const handleRename = async (todo: Todo, newTitle: string) => {
    if (!newTitle.trim() || newTitle === todo.title) { setEditingId(null); return; }
    try {
      const updated = await api.update(todo.id, { title: newTitle.trim() });
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setEditingId(null);
    }
  };

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = todos.filter((t) => t.status === s).length;
    return acc;
  }, {} as Record<TodoStatus, number>);

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner">
          <h1>
            <span className="logo-bracket">[</span>
            todo
            <span className="logo-bracket">]</span>
          </h1>
          <p className="tagline">monorepo · pnpm workspaces · express + react</p>
        </div>
      </header>

      <main className="main">
        {/* Stats */}
        <div className="stats">
          {STATUSES.map((s) => (
            <div className="stat" key={s}>
              <span className="stat-count" style={{ color: STATUS_META[s].color }}>
                {counts[s]}
              </span>
              <span className="stat-label">{STATUS_META[s].label}</span>
            </div>
          ))}
        </div>

        {/* Add form */}
        <form className="add-form" onSubmit={handleCreate}>
          <input
            ref={inputRef}
            className="add-input"
            placeholder="Nouvelle tâche…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={creating}
          />
          <button className="add-btn" type="submit" disabled={creating || !input.trim()}>
            {creating ? "…" : "+"}
          </button>
        </form>

        {error && (
          <div className="error-bar">
            ⚠ {error}
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="empty">Chargement…</div>
        ) : todos.length === 0 ? (
          <div className="empty">Aucune tâche. Ajoutes-en une !</div>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className={`todo-item status-${todo.status}`}>
                <button
                  className="status-pill"
                  title="Changer le statut"
                  onClick={() => cycleStatus(todo)}
                  style={{ borderColor: STATUS_META[todo.status].color, color: STATUS_META[todo.status].color }}
                >
                  {STATUS_META[todo.status].label}
                </button>

                <div className="todo-body">
                  {editingId === todo.id ? (
                    <input
                      className="title-edit"
                      defaultValue={todo.title}
                      autoFocus
                      onBlur={(e) => handleRename(todo, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(todo, (e.target as HTMLInputElement).value);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                    />
                  ) : (
                    <span
                      className={`todo-title ${todo.status === "done" ? "strikethrough" : ""}`}
                      onDoubleClick={() => setEditingId(todo.id)}
                      title="Double-clic pour modifier"
                    >
                      {todo.title}
                    </span>
                  )}
                  {todo.description && (
                    <span className="todo-desc">{todo.description}</span>
                  )}
                </div>

                <button
                  className="delete-btn"
                  title="Supprimer"
                  onClick={() => handleDelete(todo.id)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
