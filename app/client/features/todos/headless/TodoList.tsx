import type { ReactNode } from "react";
import { useTodos } from "../hooks/useTodos";
import type { Todo } from "../types";

export interface TodoListRenderProps {
  todos: Todo[];
  total: number;
  remaining: number;
  completed: number;
  isEmpty: boolean;
}

interface TodoListProps {
  children: (props: TodoListRenderProps) => ReactNode;
}

export function TodoList({ children }: TodoListProps) {
  const state = useTodos();
  return <>{children(state)}</>;
}
