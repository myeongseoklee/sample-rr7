/**
 * HTTP adapter for the Tag domain.
 */
import { container } from "~/server/container";

export function list() {
  return container.tagController.list();
}

export function create(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const color = String(formData.get("color") ?? "#94a3b8");
  return container.tagController.create(name, color);
}

export function remove(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  return container.tagController.remove(id);
}
