import { Container } from "@freshgum/typedi";

// Side-effect imports: these modules' @Service({ id: TOKEN }, []) decorators
// bind the token → concrete implementation when evaluated. No code path
// imports these classes directly (use cases reference the tokens), so we must
// force-load the modules here for the bindings to register.
import "./infrastructure/repositories/InMemoryTodoRepository";
import "./infrastructure/repositories/InMemoryTagRepository";

import { TodoController } from "./interfaces/controllers/TodoController";
import { TagController } from "./interfaces/controllers/TagController";

interface AppContainer {
  todoController: TodoController;
  tagController: TagController;
}

declare global {
  // eslint-disable-next-line no-var
  var __APP_CONTAINER__: AppContainer | undefined;
}

function bootstrap(): AppContainer {
  return {
    todoController: Container.get(TodoController),
    tagController: Container.get(TagController),
  };
}

export const container: AppContainer =
  globalThis.__APP_CONTAINER__ ?? (globalThis.__APP_CONTAINER__ = bootstrap());
