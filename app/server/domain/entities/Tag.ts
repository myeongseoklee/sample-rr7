export interface TagProps {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export class Tag {
  private readonly _id: string;
  private _name: string;
  private _color: string;
  private readonly _createdAt: Date;

  constructor(props: TagProps) {
    if (!props.name.trim()) {
      throw new Error("Tag name must not be empty");
    }
    this._id = props.id;
    this._name = props.name;
    this._color = props.color;
    this._createdAt = props.createdAt;
  }

  get id(): string {
    return this._id;
  }
  get name(): string {
    return this._name;
  }
  get color(): string {
    return this._color;
  }
  get createdAt(): Date {
    return this._createdAt;
  }

  rename(name: string): void {
    if (!name.trim()) throw new Error("Tag name must not be empty");
    this._name = name;
  }

  recolor(color: string): void {
    this._color = color;
  }

  toJSON(): TagProps {
    return {
      id: this._id,
      name: this._name,
      color: this._color,
      createdAt: this._createdAt,
    };
  }
}
