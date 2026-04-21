import { type ReactNode, useState } from "react";
import { useTagMutations } from "../hooks/useTagMutations";

const PRESET_COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

export interface TagFormRenderProps {
  name: string;
  setName: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  submit: () => void;
  canSubmit: boolean;
  isSubmitting: boolean;
  presetColors: readonly string[];
}

interface TagFormProps {
  children: (props: TagFormRenderProps) => ReactNode;
}

export function TagForm({ children }: TagFormProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const { create, isPending } = useTagMutations();

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0 && !isPending;

  const submit = () => {
    if (!canSubmit) return;
    create(trimmed, color);
    setName("");
  };

  return (
    <>
      {children({
        name,
        setName,
        color,
        setColor,
        submit,
        canSubmit,
        isSubmitting: isPending,
        presetColors: PRESET_COLORS,
      })}
    </>
  );
}
