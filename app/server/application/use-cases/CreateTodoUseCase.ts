import { Service } from "@freshgum/typedi";
import { Todo } from "../../domain/entities/Todo";
import type { ITodoRepository } from "../../domain/repositories/ITodoRepository";
import { TODO_REPOSITORY } from "../../domain/tokens";
import { IdGenerator } from "../../shared/ids";
import { Logger } from "../../shared/logger";

export interface CreateTodoInput {
  title: string;
}

@Service([TODO_REPOSITORY, IdGenerator, Logger])
export class CreateTodoUseCase {
  constructor(
    private readonly todoRepository: ITodoRepository,
    private readonly ids: IdGenerator,
    private readonly logger: Logger,
  ) {}

  async execute(input: CreateTodoInput): Promise<Todo> {
    const todo = new Todo({
      id: this.ids.generate(),
      title: input.title.trim(),
      completed: false,
      createdAt: new Date(),
      tagIds: [],
    });

    await this.todoRepository.save(todo);
    this.logger.info("todo.created", { id: todo.id, title: todo.title });
    return todo;
  }
}
