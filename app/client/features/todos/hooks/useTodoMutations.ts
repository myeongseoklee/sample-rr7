import { useFetcher } from "react-router";
import { TODO_INTENTS } from "~/shared/intents/todo-intents";

/**
 * Todo mutations submit to the CURRENT route's action (the todos page).
 * The intent string selects which handler in the action registry runs.
 */
export function useTodoMutations() {
  const fetcher = useFetcher({ key: "todos" });
  const isPending = fetcher.state !== "idle";

  return {
    isPending,
    create: (title: string) => {
      fetcher.submit(
        { intent: TODO_INTENTS.CREATE, title },
        { method: "post" },
      );
    },
    toggle: (id: string) => {
      fetcher.submit(
        { intent: TODO_INTENTS.TOGGLE, id },
        { method: "post" },
      );
    },
    remove: (id: string) => {
      fetcher.submit(
        { intent: TODO_INTENTS.DELETE, id },
        { method: "post" },
      );
    },
  };
}
