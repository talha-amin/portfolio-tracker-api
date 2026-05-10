import { HoldingStore } from "../../src/models/store";
import { Holding } from "../../src/models/types";

const mockHolding: Holding = {
  id: "test-1",
  symbol: "AAPL",
  name: "Apple Inc",
  quantity: 10,
  buyPrice: 150,
  buyDate: "2024-01-15",
  currency: "USD",
};

describe("HoldingStore", () => {
  let store: HoldingStore;

  beforeEach(() => {
    store = new HoldingStore();
  });

  it("starts empty", () => {
    expect(store.getAll()).toEqual([]);
    expect(store.count()).toBe(0);
  });

  it("creates and retrieves a holding", () => {
    store.create(mockHolding);
    expect(store.getById("test-1")).toEqual(mockHolding);
    expect(store.count()).toBe(1);
  });

  it("returns undefined for non-existent id", () => {
    expect(store.getById("fake")).toBeUndefined();
  });

  it("updates an existing holding", () => {
    store.create(mockHolding);
    const updated = store.update("test-1", { quantity: 20 });
    expect(updated?.quantity).toBe(20);
    expect(updated?.symbol).toBe("AAPL"); // unchanged fields preserved
  });

  it("returns undefined when updating non-existent holding", () => {
    expect(store.update("fake", { quantity: 5 })).toBeUndefined();
  });

  it("prevents id from being changed via update", () => {
    store.create(mockHolding);
    const updated = store.update("test-1", { id: "hacked" } as any);
    expect(updated?.id).toBe("test-1");
  });

  it("deletes an existing holding", () => {
    store.create(mockHolding);
    expect(store.delete("test-1")).toBe(true);
    expect(store.count()).toBe(0);
  });

  it("returns false when deleting non-existent holding", () => {
    expect(store.delete("fake")).toBe(false);
  });

  it("clears all holdings", () => {
    store.create(mockHolding);
    store.create({ ...mockHolding, id: "test-2" });
    store.clear();
    expect(store.count()).toBe(0);
  });
});
