import { useFetcher } from "react-router";
import { TODO_INTENTS } from "~/shared/intents/todo-intents";

/**
 * Attaching/detaching tags from a todo is a Todo aggregate operation, so it
 * lives on the todos-page action (separate key so pending state doesn't collide
 * with CRUD mutations).
 */
export function useTodoTagMutations() {
  const fetcher = useFetcher({ key: "todo-tags" });
  const isPending = fetcher.state !== "idle";

  return {
    isPending,
    attach: (todoId: string, tagId: string) => {
      fetcher.submit(
        { intent: TODO_INTENTS.ATTACH_TAG, todoId, tagId },
        { method: "post" },
      );
    },
    detach: (todoId: string, tagId: string) => {
      fetcher.submit(
        { intent: TODO_INTENTS.DETACH_TAG, todoId, tagId },
        { method: "post" },
      );
    },
  };
}
