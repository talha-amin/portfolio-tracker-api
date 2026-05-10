export interface Holding {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  buyDate: string;
  currency: string;
}

export interface HoldingWithMetrics extends Holding {
  currentPrice: number;
  currentValue: number;
  totalCost: number;
  profitLoss: number;
  profitLossPercent: number;
  daysSincepurchase: number;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  holdingCount: number;
  topPerformer: { symbol: string; profitLossPercent: number } | null;
  worstPerformer: { symbol: string; profitLossPercent: number } | null;
  allocationBySymbol: Record<string, number>;
}

export interface CreateHoldingInput {
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  buyDate?: string;
  currency?: string;
}

export interface UpdateHoldingInput {
  quantity?: number;
  buyPrice?: number;
  name?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
