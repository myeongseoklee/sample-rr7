import { Service } from "@freshgum/typedi";
import type { TodoProps } from "../../domain/entities/Todo";
import { CreateTodoUseCase } from "../../application/use-cases/CreateTodoUseCase";
import { DeleteTodoUseCase } from "../../application/use-cases/DeleteTodoUseCase";
import { ListTodosUseCase } from "../../application/use-cases/ListTodosUseCase";
import {
  ToggleTodoUseCase,
  TodoNotFoundError,
} from "../../application/use-cases/ToggleTodoUseCase";
import {
  AttachTagToTodoUseCase,
  TagNotFoundError,
} from "../../application/use-cases/tags/AttachTagToTodoUseCase";
import { DetachTagFromTodoUseCase } from "../../application/use-cases/tags/DetachTagFromTodoUseCase";

export type TodoDTO = TodoProps;

@Service([
  ListTodosUseCase,
  CreateTodoUseCase,
  ToggleTodoUseCase,
  DeleteTodoUseCase,
  AttachTagToTodoUseCase,
  DetachTagFromTodoUseCase,
])
export class TodoController {
  constructor(
    private readonly listTodos: ListTodosUseCase,
    private readonly createTodo: CreateTodoUseCase,
    private readonly toggleTodo: ToggleTodoUseCase,
    private readonly deleteTodo: DeleteTodoUseCase,
    private readonly attachTagUseCase: AttachTagToTodoUseCase,
    private readonly detachTagUseCase: DetachTagFromTodoUseCase,
  ) {}

  async list(): Promise<TodoDTO[]> {
    const todos = await this.listTodos.execute();
    return todos.map((todo) => todo.toJSON());
  }

  async create(title: string): Promise<TodoDTO> {
    if (!title || !title.trim()) {
      throw new Response("title is required", { status: 400 });
    }
    const todo = await this.createTodo.execute({ title });
    return todo.toJSON();
  }

  async toggle(id: string): Promise<TodoDTO> {
    if (!id) throw new Response("id is required", { status: 400 });
    try {
      const todo = await this.toggleTodo.execute(id);
      return todo.toJSON();
    } catch (err) {
      if (err instanceof TodoNotFoundError) {
        throw new Response(err.message, { status: 404 });
      }
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    if (!id) throw new Response("id is required", { status: 400 });
    await this.deleteTodo.execute(id);
  }

  async attachTag(todoId: string, tagId: string): Promise<void> {
    if (!todoId || !tagId) {
      throw new Response("todoId and tagId required", { status: 400 });
    }
    try {
      await this.attachTagUseCase.execute(todoId, tagId);
    } catch (err) {
      if (err instanceof TodoNotFoundError || err instanceof TagNotFoundError) {
        throw new Response(err.message, { status: 404 });
      }
      throw err;
    }
  }

  async detachTag(todoId: string, tagId: string): Promise<void> {
    if (!todoId || !tagId) {
      throw new Response("todoId and tagId required", { status: 400 });
    }
    try {
      await this.detachTagUseCase.execute(todoId, tagId);
    } catch (err) {
      if (err instanceof TodoNotFoundError) {
        throw new Response(err.message, { status: 404 });
      }
      throw err;
    }
  }
}
