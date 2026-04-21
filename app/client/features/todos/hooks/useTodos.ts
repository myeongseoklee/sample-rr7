import { useLoaderData } from "react-router";
import type { Todo } from "../types";

interface LoaderData {
  todos: Todo[];
}

export interface UseTodosResult {
  todos: Todo[];
  total: number;
  remaining: number;
  completed: number;
  isEmpty: boolean;
}

export function useTodos(): UseTodosResult {
  const { todos } = useLoaderData() as LoaderData;
  const completed = todos.filter((t) => t.completed).length;
  const remaining = todos.length - completed;

  return {
    todos,
    total: todos.length,
    remaining,
    completed,
    isEmpty: todos.length === 0,
  };
}
