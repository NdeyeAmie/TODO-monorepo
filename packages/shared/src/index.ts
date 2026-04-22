// ─── Todo types shared between frontend & backend ───────────────────────────

export type TodoStatus = "pending" | "in_progress" | "done";

export interface Todo {
  id: string;
  title: string;
  description?: string;
  status: TodoStatus;
  createdAt: string; // ISO date string
  updatedAt: string;
}

// ─── API request / response shapes ───────────────────────────────────────────

export interface CreateTodoRequest {
  title: string;
  description?: string;
}

export interface UpdateTodoRequest {
  title?: string;
  description?: string;
  status?: TodoStatus;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  statusCode: number;
}
