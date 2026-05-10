import request from "supertest";
import { createApp } from "../../src/app";
import { HoldingStore } from "../../src/models/store";
import express from "express";
import { beforeEach, describe, expect, it } from "@jest/globals";

let app: express.Express;
let store: HoldingStore;

beforeEach(() => {
  store = new HoldingStore();
  app = createApp(store);
});

describe("GET /health", () => {
  it("returns ok status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.timestamp).toBeDefined();
  });
});

describe("POST /api/holdings", () => {
  const validHolding = {
    symbol: "AAPL",
    name: "Apple Inc",
    quantity: 10,
    buyPrice: 150.0,
    buyDate: "2024-01-15",
  };

  it("creates a new holding", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send(validHolding);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.symbol).toBe("AAPL");
    expect(res.body.data.quantity).toBe(10);
    expect(res.body.data.id).toBeDefined();
  });

  it("converts symbol to uppercase", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send({ ...validHolding, symbol: "aapl" });

    expect(res.body.data.symbol).toBe("AAPL");
  });

  it("uses current date when buyDate not provided", async () => {
    const { buyDate, ...noBuyDate } = validHolding;
    const res = await request(app)
      .post("/api/holdings")
      .send(noBuyDate);

    expect(res.status).toBe(201);
    expect(res.body.data.buyDate).toBeDefined();
  });

  it("defaults currency to USD", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send(validHolding);

    expect(res.body.data.currency).toBe("USD");
  });

  it("includes enriched metrics in response", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send(validHolding);

    expect(res.body.data.currentPrice).toBeDefined();
    expect(res.body.data.currentValue).toBeDefined();
    expect(res.body.data.profitLoss).toBeDefined();
    expect(res.body.data.profitLossPercent).toBeDefined();
  });

  it("rejects missing symbol", async () => {
    const { symbol, ...noSymbol } = validHolding;
    const res = await request(app)
      .post("/api/holdings")
      .send(noSymbol);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain("symbol");
  });

  it("rejects negative quantity", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send({ ...validHolding, quantity: -5 });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("quantity");
  });

  it("rejects zero buyPrice", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send({ ...validHolding, buyPrice: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("buyPrice");
  });

  it("rejects future buyDate", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send({ ...validHolding, buyDate: "2099-01-01" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("future");
  });

  it("rejects invalid buyDate format", async () => {
    const res = await request(app)
      .post("/api/holdings")
      .send({ ...validHolding, buyDate: "not-a-date" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("valid date");
  });
});

describe("GET /api/holdings", () => {
  it("returns empty array when no holdings", async () => {
    const res = await request(app).get("/api/holdings");

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.count).toBe(0);
  });

  it("returns all holdings with metrics", async () => {
    await request(app).post("/api/holdings").send({
      symbol: "AAPL",
      name: "Apple",
      quantity: 10,
      buyPrice: 150,
    });
    await request(app).post("/api/holdings").send({
      symbol: "GOOGL",
      name: "Google",
      quantity: 5,
      buyPrice: 140,
    });

    const res = await request(app).get("/api/holdings");

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta.count).toBe(2);
    expect(res.body.data[0].currentPrice).toBeDefined();
  });
});

describe("GET /api/holdings/:id", () => {
  it("returns a single holding", async () => {
    const create = await request(app).post("/api/holdings").send({
      symbol: "MSFT",
      name: "Microsoft",
      quantity: 15,
      buyPrice: 380,
    });
    const id = create.body.data.id;

    const res = await request(app).get(`/api/holdings/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.symbol).toBe("MSFT");
    expect(res.body.data.quantity).toBe(15);
  });

  it("returns 404 for non-existent holding", async () => {
    const res = await request(app).get("/api/holdings/non-existent-id");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe("PUT /api/holdings/:id", () => {
  it("updates holding quantity", async () => {
    const create = await request(app).post("/api/holdings").send({
      symbol: "AAPL",
      name: "Apple",
      quantity: 10,
      buyPrice: 150,
    });
    const id = create.body.data.id;

    const res = await request(app)
      .put(`/api/holdings/${id}`)
      .send({ quantity: 20 });

    expect(res.status).toBe(200);
    expect(res.body.data.quantity).toBe(20);
    expect(res.body.data.symbol).toBe("AAPL");
  });

  it("returns 404 for non-existent holding", async () => {
    const res = await request(app)
      .put("/api/holdings/fake-id")
      .send({ quantity: 20 });

    expect(res.status).toBe(404);
  });

  it("rejects empty update body", async () => {
    const create = await request(app).post("/api/holdings").send({
      symbol: "AAPL",
      name: "Apple",
      quantity: 10,
      buyPrice: 150,
    });

    const res = await request(app)
      .put(`/api/holdings/${create.body.data.id}`)
      .send({});

    expect(res.status).toBe(400);
  });

  it("rejects negative quantity update", async () => {
    const create = await request(app).post("/api/holdings").send({
      symbol: "AAPL",
      name: "Apple",
      quantity: 10,
      buyPrice: 150,
    });

    const res = await request(app)
      .put(`/api/holdings/${create.body.data.id}`)
      .send({ quantity: -5 });

    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/holdings/:id", () => {
  it("deletes an existing holding", async () => {
    const create = await request(app).post("/api/holdings").send({
      symbol: "TSLA",
      name: "Tesla",
      quantity: 5,
      buyPrice: 200,
    });
    const id = create.body.data.id;

    const res = await request(app).delete(`/api/holdings/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.deleted).toBe(true);

    // Verify it's gone
    const get = await request(app).get(`/api/holdings/${id}`);
    expect(get.status).toBe(404);
  });

  it("returns 404 for non-existent holding", async () => {
    const res = await request(app).delete("/api/holdings/fake-id");
    expect(res.status).toBe(404);
  });
});

describe("GET /api/holdings/summary", () => {
  it("returns empty summary when no holdings", async () => {
    const res = await request(app).get("/api/holdings/summary");

    expect(res.status).toBe(200);
    expect(res.body.data.holdingCount).toBe(0);
    expect(res.body.data.totalValue).toBe(0);
    expect(res.body.data.topPerformer).toBeNull();
  });

  it("returns correct summary with holdings", async () => {
    await request(app).post("/api/holdings").send({
      symbol: "AAPL",
      name: "Apple",
      quantity: 10,
      buyPrice: 150,
    });
    await request(app).post("/api/holdings").send({
      symbol: "GOOGL",
      name: "Google",
      quantity: 5,
      buyPrice: 140,
    });

    const res = await request(app).get("/api/holdings/summary");

    expect(res.status).toBe(200);
    expect(res.body.data.holdingCount).toBe(2);
    expect(res.body.data.totalValue).toBeGreaterThan(0);
    expect(res.body.data.totalCost).toBeGreaterThan(0);
    expect(res.body.data.topPerformer).toBeDefined();
    expect(res.body.data.worstPerformer).toBeDefined();
    expect(res.body.data.allocationBySymbol).toBeDefined();
    expect(res.body.data.allocationBySymbol.AAPL).toBeDefined();
  });
});

describe("404 handler", () => {
  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/api/unknown");
    expect(res.status).toBe(404);
    expect(res.body.error).toContain("not found");
  });
});
