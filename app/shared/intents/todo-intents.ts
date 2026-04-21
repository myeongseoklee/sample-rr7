/**
 * Intent strings are a shared contract between the browser (fetcher.submit) and
 * the route action dispatcher. Keep them in sync by importing from this file on
 * both sides instead of hard-coding string literals.
 */
export const TODO_INTENTS = {
  CREATE: "todo.create",
  TOGGLE: "todo.toggle",
  DELETE: "todo.delete",
  ATTACH_TAG: "todo.attachTag",
  DETACH_TAG: "todo.detachTag",
} as const;

export type TodoIntent = (typeof TODO_INTENTS)[keyof typeof TODO_INTENTS];
