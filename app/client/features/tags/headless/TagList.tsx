import type { ReactNode } from "react";
import { useTags } from "../hooks/useTags";
import { useTagMutations } from "../hooks/useTagMutations";
import type { Tag } from "../types";

export interface TagListRenderProps {
  tags: Tag[];
  remove: (id: string) => void;
  isPending: boolean;
}

interface TagListProps {
  children: (props: TagListRenderProps) => ReactNode;
}

export function TagList({ children }: TagListProps) {
  const { tags } = useTags();
  const { remove, isPending } = useTagMutations();

  return <>{children({ tags, remove, isPending })}</>;
}
