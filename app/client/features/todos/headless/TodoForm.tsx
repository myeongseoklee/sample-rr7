import { type ReactNode, useState } from "react";
import { useTodoMutations } from "../hooks/useTodoMutations";

export interface TodoFormRenderProps {
  title: string;
  setTitle: (value: string) => void;
  submit: () => void;
  canSubmit: boolean;
  isSubmitting: boolean;
}

interface TodoFormProps {
  children: (props: TodoFormRenderProps) => ReactNode;
  onCreated?: (title: string) => void;
}

export function TodoForm({ children, onCreated }: TodoFormProps) {
  const [title, setTitle] = useState("");
  const { create, isPending } = useTodoMutations();

  const trimmed = title.trim();
  const canSubmit = trimmed.length > 0 && !isPending;

  const submit = () => {
    if (!canSubmit) return;
    create(trimmed);
    setTitle("");
    onCreated?.(trimmed);
  };

  return (
    <>
      {children({
        title,
        setTitle,
        submit,
        canSubmit,
        isSubmitting: isPending,
      })}
    </>
  );
}
