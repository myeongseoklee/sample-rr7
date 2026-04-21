export interface TodoProps {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  tagIds: string[];
}

export class Todo {
  private readonly _id: string;
  private _title: string;
  private _completed: boolean;
  private readonly _createdAt: Date;
  private readonly _tagIds: Set<string>;

  constructor(props: TodoProps) {
    if (!props.title.trim()) {
      throw new Error("Todo title must not be empty");
    }
    this._id = props.id;
    this._title = props.title;
    this._completed = props.completed;
    this._createdAt = props.createdAt;
    this._tagIds = new Set(props.tagIds);
  }

  get id(): string {
    return this._id;
  }
  get title(): string {
    return this._title;
  }
  get completed(): boolean {
    return this._completed;
  }
  get createdAt(): Date {
    return this._createdAt;
  }
  get tagIds(): string[] {
    return Array.from(this._tagIds);
  }

  rename(title: string): void {
    if (!title.trim()) throw new Error("Todo title must not be empty");
    this._title = title;
  }

  toggle(): void {
    this._completed = !this._completed;
  }

  attachTag(tagId: string): void {
    this._tagIds.add(tagId);
  }

  detachTag(tagId: string): void {
    this._tagIds.delete(tagId);
  }

  toJSON(): TodoProps {
    return {
      id: this._id,
      title: this._title,
      completed: this._completed,
      createdAt: this._createdAt,
      tagIds: this.tagIds,
    };
  }
}
