import type { ReactNode } from "react";
import { useTodoMutations } from "../hooks/useTodoMutations";
import type { Todo } from "../types";

export interface TodoItemRenderProps {
  todo: Todo;
  toggle: () => void;
  remove: () => void;
  isBusy: boolean;
}

interface TodoItemProps {
  todo: Todo;
  children: (props: TodoItemRenderProps) => ReactNode;
}

export function TodoItem({ todo, children }: TodoItemProps) {
  const { toggle, remove, isPending } = useTodoMutations();

  return (
    <>
      {children({
        todo,
        toggle: () => toggle(todo.id),
        remove: () => remove(todo.id),
        isBusy: isPending,
      })}
    </>
  );
}
