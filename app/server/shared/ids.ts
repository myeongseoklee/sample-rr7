import { Service } from "@freshgum/typedi";

@Service([])
export class IdGenerator {
  generate(): string {
    return crypto.randomUUID();
  }
}
