import { Service } from "@freshgum/typedi";
import { Tag } from "../../../domain/entities/Tag";
import type { ITagRepository } from "../../../domain/repositories/ITagRepository";
import { TAG_REPOSITORY } from "../../../domain/tokens";
import { IdGenerator } from "../../../shared/ids";
import { Logger } from "../../../shared/logger";

export interface CreateTagInput {
  name: string;
  color: string;
}

@Service([TAG_REPOSITORY, IdGenerator, Logger])
export class CreateTagUseCase {
  constructor(
    private readonly tagRepository: ITagRepository,
    private readonly ids: IdGenerator,
    private readonly logger: Logger,
  ) {}

  async execute(input: CreateTagInput): Promise<Tag> {
    const tag = new Tag({
      id: this.ids.generate(),
      name: input.name.trim(),
      color: input.color || "#94a3b8",
      createdAt: new Date(),
    });
    await this.tagRepository.save(tag);
    this.logger.info("tag.created", { id: tag.id, name: tag.name });
    return tag;
  }
}
