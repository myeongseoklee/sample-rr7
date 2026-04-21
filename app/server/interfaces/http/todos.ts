/**
 * HTTP adapter for the Todo domain.
 *
 * Takes raw HTTP inputs (FormData today; JSON or URL params tomorrow) and
 * delegates to the transport-agnostic TodoController. Lives between routes
 * and controllers so any route — page action or /api/* resource — can share
 * the same parsing + error-mapping logic.
 */
import { container } from "~/server/container";

export function list() {
  return container.todoController.list();
}

export function create(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  return container.todoController.create(title);
}

export function toggle(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  return container.todoController.toggle(id);
}

export function remove(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  return container.todoController.remove(id);
}

export function attachTag(formData: FormData) {
  const todoId = String(formData.get("todoId") ?? "");
  const tagId = String(formData.get("tagId") ?? "");
  return container.todoController.attachTag(todoId, tagId);
}

export function detachTag(formData: FormData) {
  const todoId = String(formData.get("todoId") ?? "");
  const tagId = String(formData.get("tagId") ?? "");
  return container.todoController.detachTag(todoId, tagId);
}
