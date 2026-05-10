import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { HoldingStore } from "../models/store";
import { CreateHoldingInput, Holding } from "../models/types";
import { enrichHolding, calculateSummary } from "../utils/portfolio";
import {
  validateCreateHolding,
  validateUpdateHolding,
} from "../middleware/validation";

export function createHoldingsRouter(store: HoldingStore): Router {
  const router = Router();

  // GET /holdings - List all holdings with current metrics
  router.get("/", (_req: Request, res: Response) => {
    const holdings = store.getAll();
    const enriched = holdings.map(enrichHolding);

    res.json({
      success: true,
      data: enriched,
      meta: { count: enriched.length },
    });
  });

  // GET /holdings/summary - Portfolio summary with totals and allocation
  router.get("/summary", (_req: Request, res: Response) => {
    const holdings = store.getAll();
    const summary = calculateSummary(holdings);

    res.json({ success: true, data: summary });
  });

  // GET /holdings/:id - Single holding with metrics
  router.get("/:id", (req: Request, res: Response) => {
    const holding = store.getById(req.params.id);

    if (!holding) {
      res.status(404).json({ success: false, error: "Holding not found" });
      return;
    }

    res.json({ success: true, data: enrichHolding(holding) });
  });

  // POST /holdings - Create a new holding
  router.post("/", validateCreateHolding, (req: Request, res: Response) => {
    const body = req.body as CreateHoldingInput;

    const holding: Holding = {
      id: uuidv4(),
      symbol: body.symbol.toUpperCase(),
      name: body.name,
      quantity: body.quantity,
      buyPrice: body.buyPrice,
      buyDate: body.buyDate || new Date().toISOString().split("T")[0],
      currency: body.currency || "USD",
    };

    const created = store.create(holding);

    res.status(201).json({ success: true, data: enrichHolding(created) });
  });

  // PUT /holdings/:id - Update a holding
  router.put("/:id", validateUpdateHolding, (req: Request, res: Response) => {
    const updated = store.update(req.params.id, req.body);

    if (!updated) {
      res.status(404).json({ success: false, error: "Holding not found" });
      return;
    }

    res.json({ success: true, data: enrichHolding(updated) });
  });

  // DELETE /holdings/:id - Remove a holding
  router.delete("/:id", (req: Request, res: Response) => {
    const deleted = store.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ success: false, error: "Holding not found" });
      return;
    }

    res.json({ success: true, data: { deleted: true } });
  });

  return router;
}
