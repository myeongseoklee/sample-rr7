import { Service } from "@freshgum/typedi";
import type { Todo } from "../../domain/entities/Todo";
import type { ITodoRepository } from "../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../domain/tokens";

export class TodoNotFoundError extends Error {
  constructor(id: string) {
    super(`Todo with id "${id}" not found`);
    this.name = "TodoNotFoundError";
  }
}

@Service([TODO_REPOSITORY])
export class ToggleTodoUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(id: string): Promise<Todo> {
    const todo = await this.todoRepository.findById(id);
    if (!todo) {
      throw new TodoNotFoundError(id);
    }

    todo.toggle();
    await this.todoRepository.save(todo);
    return todo;
  }
}
