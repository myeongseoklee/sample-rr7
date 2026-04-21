import { Service } from "@freshgum/typedi";
import type { Todo } from "../../domain/entities/Todo";
import type { ITodoRepository } from "../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../domain/tokens";

@Service({ id: TODO_REPOSITORY }, [])
export class InMemoryTodoRepository implements ITodoRepository {
  private readonly store = new Map<string, Todo>();

  async findAll(): Promise<Todo[]> {
    return Array.from(this.store.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  async findById(id: string): Promise<Todo | null> {
    return this.store.get(id) ?? null;
  }

  async save(todo: Todo): Promise<void> {
    this.store.set(todo.id, todo);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}
