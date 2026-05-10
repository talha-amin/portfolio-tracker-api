import { enrichHolding, calculateSummary } from "../../src/utils/portfolio";
import { Holding } from "../../src/models/types";

const mockHolding: Holding = {
  id: "test-1",
  symbol: "AAPL",
  name: "Apple Inc",
  quantity: 10,
  buyPrice: 150.0,
  buyDate: "2024-01-15",
  currency: "USD",
};

describe("enrichHolding", () => {
  it("adds currentPrice to holding", () => {
    const result = enrichHolding(mockHolding);
    expect(result.currentPrice).toBeDefined();
    expect(result.currentPrice).toBeGreaterThan(0);
  });

  it("calculates currentValue correctly", () => {
    const result = enrichHolding(mockHolding);
    expect(result.currentValue).toBe(
      Math.round(result.currentPrice * mockHolding.quantity * 100) / 100
    );
  });

  it("calculates totalCost correctly", () => {
    const result = enrichHolding(mockHolding);
    expect(result.totalCost).toBe(mockHolding.buyPrice * mockHolding.quantity);
  });

  it("calculates profitLoss as currentValue minus totalCost", () => {
    const result = enrichHolding(mockHolding);
    const expected = Math.round((result.currentValue - result.totalCost) * 100) / 100;
    expect(result.profitLoss).toBe(expected);
  });

  it("calculates profitLossPercent correctly", () => {
    const result = enrichHolding(mockHolding);
    const expected =
      Math.round((result.profitLoss / result.totalCost) * 10000) / 100;
    expect(result.profitLossPercent).toBe(expected);
  });

  it("calculates daysSincePurchase", () => {
    const result = enrichHolding(mockHolding);
    expect(result.daysSincepurchase).toBeGreaterThan(0);
  });

  it("preserves original holding fields", () => {
    const result = enrichHolding(mockHolding);
    expect(result.id).toBe(mockHolding.id);
    expect(result.symbol).toBe(mockHolding.symbol);
    expect(result.name).toBe(mockHolding.name);
    expect(result.quantity).toBe(mockHolding.quantity);
  });
});

describe("calculateSummary", () => {
  it("returns empty summary for no holdings", () => {
    const result = calculateSummary([]);
    expect(result.holdingCount).toBe(0);
    expect(result.totalValue).toBe(0);
    expect(result.totalCost).toBe(0);
    expect(result.topPerformer).toBeNull();
    expect(result.worstPerformer).toBeNull();
  });

  it("calculates correct holdingCount", () => {
    const holdings: Holding[] = [
      mockHolding,
      { ...mockHolding, id: "test-2", symbol: "GOOGL" },
    ];
    const result = calculateSummary(holdings);
    expect(result.holdingCount).toBe(2);
  });

  it("calculates totalCost as sum of all holdings cost", () => {
    const holdings: Holding[] = [
      { ...mockHolding, quantity: 10, buyPrice: 100 },
      { ...mockHolding, id: "test-2", symbol: "GOOGL", quantity: 5, buyPrice: 200 },
    ];
    const result = calculateSummary(holdings);
    expect(result.totalCost).toBe(2000); // (10*100) + (5*200)
  });

  it("identifies top and worst performers", () => {
    const holdings: Holding[] = [
      { ...mockHolding, symbol: "AAPL", buyPrice: 150 },
      { ...mockHolding, id: "test-2", symbol: "GOOGL", buyPrice: 140 },
    ];
    const result = calculateSummary(holdings);
    expect(result.topPerformer).toBeDefined();
    expect(result.topPerformer!.symbol).toBeDefined();
    expect(result.worstPerformer).toBeDefined();
  });

  it("calculates allocation percentages that sum to ~100", () => {
    const holdings: Holding[] = [
      mockHolding,
      { ...mockHolding, id: "test-2", symbol: "GOOGL" },
    ];
    const result = calculateSummary(holdings);
    const totalAllocation = Object.values(result.allocationBySymbol).reduce(
      (sum, pct) => sum + pct,
      0
    );
    expect(totalAllocation).toBeCloseTo(100, 0);
  });
});
