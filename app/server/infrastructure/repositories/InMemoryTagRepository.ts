import { Service } from "@freshgum/typedi";
import type { Tag } from "../../domain/entities/Tag";
import type { ITagRepository } from "../../domain/repositories/ITagRepository";
import { TAG_REPOSITORY } from "../../domain/tokens";

@Service({ id: TAG_REPOSITORY }, [])
export class InMemoryTagRepository implements ITagRepository {
  private readonly store = new Map<string, Tag>();

  async findAll(): Promise<Tag[]> {
    return Array.from(this.store.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }

  async findById(id: string): Promise<Tag | null> {
    return this.store.get(id) ?? null;
  }

  async save(tag: Tag): Promise<void> {
    this.store.set(tag.id, tag);
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }
}
