import * as todoHttp from "~/server/interfaces/http/todos";
import { TODO_INTENTS } from "~/shared/intents/todo-intents";

export type IntentHandler = (formData: FormData) => Promise<unknown>;

/**
 * Maps intent strings (submitted by the browser) to shared HTTP handlers.
 * Adding a new intent = one line here + one exported function in
 * server/interfaces/http/todos.ts.
 */
export const todoIntentRegistry: Record<string, IntentHandler> = {
  [TODO_INTENTS.CREATE]: todoHttp.create,
  [TODO_INTENTS.TOGGLE]: todoHttp.toggle,
  [TODO_INTENTS.DELETE]: todoHttp.remove,
  [TODO_INTENTS.ATTACH_TAG]: todoHttp.attachTag,
  [TODO_INTENTS.DETACH_TAG]: todoHttp.detachTag,
};
