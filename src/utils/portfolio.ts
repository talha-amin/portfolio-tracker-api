import { Holding, HoldingWithMetrics, PortfolioSummary } from "../models/types";
import { getCurrentPrice } from "./prices";

export function enrichHolding(holding: Holding): HoldingWithMetrics {
  const currentPrice = getCurrentPrice(holding.symbol);
  const currentValue = Math.round(currentPrice * holding.quantity * 100) / 100;
  const totalCost = Math.round(holding.buyPrice * holding.quantity * 100) / 100;
  const profitLoss = Math.round((currentValue - totalCost) * 100) / 100;
  const profitLossPercent =
    totalCost > 0 ? Math.round((profitLoss / totalCost) * 10000) / 100 : 0;

  const buyDate = new Date(holding.buyDate);
  const now = new Date();
  const daysSincepurchase = Math.floor(
    (now.getTime() - buyDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    ...holding,
    currentPrice,
    currentValue,
    totalCost,
    profitLoss,
    profitLossPercent,
    daysSincepurchase,
  };
}

export function calculateSummary(holdings: Holding[]): PortfolioSummary {
  if (holdings.length === 0) {
    return {
      totalValue: 0,
      totalCost: 0,
      totalProfitLoss: 0,
      totalProfitLossPercent: 0,
      holdingCount: 0,
      topPerformer: null,
      worstPerformer: null,
      allocationBySymbol: {},
    };
  }

  const enriched = holdings.map(enrichHolding);

  const totalValue = enriched.reduce((sum, h) => sum + h.currentValue, 0);
  const totalCost = enriched.reduce((sum, h) => sum + h.totalCost, 0);
  const totalProfitLoss = Math.round((totalValue - totalCost) * 100) / 100;
  const totalProfitLossPercent =
    totalCost > 0
      ? Math.round((totalProfitLoss / totalCost) * 10000) / 100
      : 0;

  const sorted = [...enriched].sort(
    (a, b) => b.profitLossPercent - a.profitLossPercent
  );

  const topPerformer = {
    symbol: sorted[0].symbol,
    profitLossPercent: sorted[0].profitLossPercent,
  };

  const worstPerformer = {
    symbol: sorted[sorted.length - 1].symbol,
    profitLossPercent: sorted[sorted.length - 1].profitLossPercent,
  };

  const allocationBySymbol: Record<string, number> = {};
  for (const h of enriched) {
    const pct =
      totalValue > 0
        ? Math.round((h.currentValue / totalValue) * 10000) / 100
        : 0;
    allocationBySymbol[h.symbol] = pct;
  }

  return {
    totalValue: Math.round(totalValue * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100,
    totalProfitLoss,
    totalProfitLossPercent,
    holdingCount: holdings.length,
    topPerformer,
    worstPerformer,
    allocationBySymbol,
  };
}
