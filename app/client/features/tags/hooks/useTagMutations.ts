import { useFetcher } from "react-router";

/**
 * Tag mutations hit the resource route `/api/tags`, which is independent from
 * any page. That makes them reusable across the app: any page that imports
 * this hook can create/delete tags without a switch statement on the host
 * route's action.
 */
export function useTagMutations() {
  const fetcher = useFetcher({ key: "tags" });
  const isPending = fetcher.state !== "idle";

  return {
    isPending,
    create: (name: string, color: string) => {
      fetcher.submit(
        { intent: "create", name, color },
        { method: "post", action: "/api/tags" },
      );
    },
    remove: (id: string) => {
      fetcher.submit(
        { intent: "delete", id },
        { method: "post", action: "/api/tags" },
      );
    },
  };
}
