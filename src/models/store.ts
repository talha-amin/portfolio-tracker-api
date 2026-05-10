import { Holding } from "./types";

/**
 * Simple in-memory store. In production this would be a database.
 * Exported as a class so tests can create isolated instances.
 */
export class HoldingStore {
  private holdings: Map<string, Holding> = new Map();

  getAll(): Holding[] {
    return Array.from(this.holdings.values());
  }

  getById(id: string): Holding | undefined {
    return this.holdings.get(id);
  }

  create(holding: Holding): Holding {
    this.holdings.set(holding.id, holding);
    return holding;
  }

  update(id: string, updates: Partial<Holding>): Holding | undefined {
    const existing = this.holdings.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates, id };
    this.holdings.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.holdings.delete(id);
  }

  clear(): void {
    this.holdings.clear();
  }

  count(): number {
    return this.holdings.size;
  }
}

// Default singleton for the app
export const holdingStore = new HoldingStore();
