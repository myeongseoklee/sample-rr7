import type { Route } from "./+types/route";
import { todoIntentRegistry } from "./intents";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");
  const handler = todoIntentRegistry[intent];
  if (!handler) {
    throw new Response(`Unknown intent: ${intent}`, { status: 400 });
  }
  await handler(formData);
  return { ok: true };
}
