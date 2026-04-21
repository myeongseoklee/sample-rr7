import { Service } from "@freshgum/typedi";
import type { Tag } from "../../../domain/entities/Tag";
import type { ITagRepository } from "../../../domain/repositories/ITagRepository";
import { TAG_REPOSITORY } from "../../../domain/tokens";

@Service([TAG_REPOSITORY])
export class ListTagsUseCase {
  constructor(private readonly tagRepository: ITagRepository) {}

  async execute(): Promise<Tag[]> {
    return this.tagRepository.findAll();
  }
}
