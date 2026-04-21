import * as tagHttp from "~/server/interfaces/http/tags";
import type { Route } from "./+types/tags";

export async function loader(_: Route.LoaderArgs) {
  const tags = await tagHttp.list();
  return Response.json({ tags });
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  switch (intent) {
    case "create": {
      const tag = await tagHttp.create(formData);
      return Response.json(tag, { status: 201 });
    }
    case "delete": {
      await tagHttp.remove(formData);
      return Response.json({ ok: true });
    }
    default:
      throw new Response(`Unknown intent: ${intent}`, { status: 400 });
  }
}
