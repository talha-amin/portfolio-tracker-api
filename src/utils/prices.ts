/**
 * Mock price service that simulates fetching current market prices.
 * In production, this would call a real API (e.g., Alpha Vantage, Yahoo Finance).
 *
 * Prices are generated deterministically from the symbol to keep tests predictable,
 * with a small random variance to simulate market movement.
 */

const BASE_PRICES: Record<string, number> = {
  AAPL: 195.5,
  GOOGL: 175.25,
  MSFT: 420.8,
  AMZN: 185.6,
  TSLA: 172.3,
  NVDA: 880.5,
  META: 505.75,
  NFLX: 625.0,
  BRK: 415.2,
  JPM: 198.4,
};

export function getCurrentPrice(symbol: string): number {
  const upperSymbol = symbol.toUpperCase();

  if (BASE_PRICES[upperSymbol] !== undefined) {
    // Add small variance (+/- 2%) to simulate market movement
    const variance = 1 + (hashCode(upperSymbol + dateKey()) % 400 - 200) / 10000;
    return Math.round(BASE_PRICES[upperSymbol] * variance * 100) / 100;
  }

  // For unknown symbols, generate a price from the symbol hash
  const hash = Math.abs(hashCode(upperSymbol));
  return Math.round(((hash % 50000) / 100 + 10) * 100) / 100;
}

export function getPrices(symbols: string[]): Record<string, number> {
  const prices: Record<string, number> = {};
  for (const symbol of symbols) {
    prices[symbol.toUpperCase()] = getCurrentPrice(symbol);
  }
  return prices;
}

// Simple string hash for deterministic pricing
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}

// Date key changes daily so prices shift day to day
function dateKey(): string {
  return new Date().toISOString().split("T")[0];
}
