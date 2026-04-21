import * as todoHttp from "~/server/interfaces/http/todos";
import * as tagHttp from "~/server/interfaces/http/tags";
import type { Route } from "./+types/route";

export async function loader(_: Route.LoaderArgs) {
  const [todos, tags] = await Promise.all([todoHttp.list(), tagHttp.list()]);
  return { todos, tags };
}
