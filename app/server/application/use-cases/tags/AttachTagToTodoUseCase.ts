import { Service } from "@freshgum/typedi";
import type { ITagRepository } from "../../../domain/repositories/ITagRepository";
import type { ITodoRepository } from "../../../domain/repositories/ITodoRepository";
import { TAG_REPOSITORY, TODO_REPOSITORY } from "../../../domain/tokens";
import { TodoNotFoundError } from "../ToggleTodoUseCase";

export class TagNotFoundError extends Error {
  constructor(id: string) {
    super(`Tag "${id}" not found`);
    this.name = "TagNotFoundError";
  }
}

@Service([TODO_REPOSITORY, TAG_REPOSITORY])
export class AttachTagToTodoUseCase {
  constructor(
    private readonly todoRepository: ITodoRepository,
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(todoId: string, tagId: string): Promise<void> {
    const [todo, tag] = await Promise.all([
      this.todoRepository.findById(todoId),
      this.tagRepository.findById(tagId),
    ]);
    if (!todo) throw new TodoNotFoundError(todoId);
    if (!tag) throw new TagNotFoundError(tagId);

    todo.attachTag(tagId);
    await this.todoRepository.save(todo);
  }
}
