import { useLoaderData } from "react-router";
import type { Tag } from "../types";

interface PageLoaderData {
  tags: Tag[];
}

export function useTags(): { tags: Tag[]; byId: Map<string, Tag> } {
  const { tags } = useLoaderData() as PageLoaderData;
  const byId = new Map(tags.map((t) => [t.id, t]));
  return { tags, byId };
}
