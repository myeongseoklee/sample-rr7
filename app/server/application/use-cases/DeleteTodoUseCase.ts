import { Service } from "@freshgum/typedi";
import type { ITodoRepository } from "../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../domain/tokens";

@Service([TODO_REPOSITORY])
export class DeleteTodoUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(id: string): Promise<void> {
    await this.todoRepository.delete(id);
  }
}
