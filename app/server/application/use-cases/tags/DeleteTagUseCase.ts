import { Service } from "@freshgum/typedi";
import type { ITagRepository } from "../../../domain/repositories/ITagRepository";
import type { ITodoRepository } from "../../../domain/repositories/ITodoRepository";
import { TAG_REPOSITORY, TODO_REPOSITORY } from "../../../domain/tokens";

@Service([TAG_REPOSITORY, TODO_REPOSITORY])
export class DeleteTagUseCase {
  constructor(
    private readonly tagRepository: ITagRepository,
    private readonly todoRepository: ITodoRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const todos = await this.todoRepository.findAll();
    for (const todo of todos) {
      if (todo.tagIds.includes(id)) {
        todo.detachTag(id);
        await this.todoRepository.save(todo);
      }
    }
    await this.tagRepository.delete(id);
  }
}
