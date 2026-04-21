import { Token } from "@freshgum/typedi";
import type { ITodoRepository } from "./repositories/ITodoRepository";
import type { ITagRepository } from "./repositories/ITagRepository";

export const TODO_REPOSITORY = new Token<ITodoRepository>("TODO_REPOSITORY");
export const TAG_REPOSITORY = new Token<ITagRepository>("TAG_REPOSITORY");
