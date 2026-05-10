import express from "express";
import { HoldingStore, holdingStore } from "./models/store";
import { createHoldingsRouter } from "./routes/holdings";

export function createApp(store: HoldingStore = holdingStore): express.Express {
  const app = express();

  app.use(express.json());

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API routes
  app.use("/api/holdings", createHoldingsRouter(store));

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ success: false, error: "Route not found" });
  });

  return app;
}
