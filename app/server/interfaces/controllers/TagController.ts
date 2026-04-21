import { Service } from "@freshgum/typedi";
import type { TagProps } from "../../domain/entities/Tag";
import { CreateTagUseCase } from "../../application/use-cases/tags/CreateTagUseCase";
import { DeleteTagUseCase } from "../../application/use-cases/tags/DeleteTagUseCase";
import { ListTagsUseCase } from "../../application/use-cases/tags/ListTagsUseCase";

export type TagDTO = TagProps;

@Service([ListTagsUseCase, CreateTagUseCase, DeleteTagUseCase])
export class TagController {
  constructor(
    private readonly listTags: ListTagsUseCase,
    private readonly createTag: CreateTagUseCase,
    private readonly deleteTag: DeleteTagUseCase,
  ) {}

  async list(): Promise<TagDTO[]> {
    const tags = await this.listTags.execute();
    return tags.map((t) => t.toJSON());
  }

  async create(name: string, color: string): Promise<TagDTO> {
    if (!name || !name.trim()) {
      throw new Response("name is required", { status: 400 });
    }
    const tag = await this.createTag.execute({ name, color });
    return tag.toJSON();
  }

  async remove(id: string): Promise<void> {
    if (!id) throw new Response("id is required", { status: 400 });
    await this.deleteTag.execute(id);
  }
}
