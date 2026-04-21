import { Service } from "@freshgum/typedi";
import type { Todo } from "../../domain/entities/Todo";
import type { ITodoRepository } from "../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../domain/tokens";

@Service([TODO_REPOSITORY])
export class ListTodosUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(): Promise<Todo[]> {
    return this.todoRepository.findAll();
  }
}
