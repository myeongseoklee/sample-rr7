import { Service } from "@freshgum/typedi";
import type { ITodoRepository } from "../../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../../domain/tokens";
import { TodoNotFoundError } from "../ToggleTodoUseCase";

@Service([TODO_REPOSITORY])
export class DetachTagFromTodoUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(todoId: string, tagId: string): Promise<void> {
    const todo = await this.todoRepository.findById(todoId);
    if (!todo) throw new TodoNotFoundError(todoId);

    todo.detachTag(tagId);
    await this.todoRepository.save(todo);
  }
}
