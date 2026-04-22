import type {
  Todo,
  CreateTodoRequest,
  UpdateTodoRequest,
  ApiResponse,
} from "@todo/shared";

const BASE = "/todos";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  const json: ApiResponse<T> = await res.json();
  return json.data;
}

export const api = {
  list: () => request<Todo[]>(BASE),
  create: (body: CreateTodoRequest) =>
    request<Todo>(BASE, { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: UpdateTodoRequest) =>
    request<Todo>(`${BASE}/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id: string) =>
    request<{ id: string }>(`${BASE}/${id}`, { method: "DELETE" }),
};
