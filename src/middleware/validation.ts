import { Request, Response, NextFunction } from "express";
import { CreateHoldingInput, UpdateHoldingInput } from "../models/types";

export function validateCreateHolding(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const body = req.body as CreateHoldingInput;
  const errors: string[] = [];

  if (!body.symbol || typeof body.symbol !== "string") {
    errors.push("symbol is required and must be a string");
  } else if (body.symbol.length > 10) {
    errors.push("symbol must be 10 characters or fewer");
  }

  if (!body.name || typeof body.name !== "string") {
    errors.push("name is required and must be a string");
  }

  if (body.quantity === undefined || typeof body.quantity !== "number") {
    errors.push("quantity is required and must be a number");
  } else if (body.quantity <= 0) {
    errors.push("quantity must be greater than 0");
  }

  if (body.buyPrice === undefined || typeof body.buyPrice !== "number") {
    errors.push("buyPrice is required and must be a number");
  } else if (body.buyPrice <= 0) {
    errors.push("buyPrice must be greater than 0");
  }

  if (body.buyDate !== undefined) {
    const date = new Date(body.buyDate);
    if (isNaN(date.getTime())) {
      errors.push("buyDate must be a valid date string");
    } else if (date > new Date()) {
      errors.push("buyDate cannot be in the future");
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, error: errors.join("; ") });
    return;
  }

  next();
}

export function validateUpdateHolding(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const body = req.body as UpdateHoldingInput;
  const errors: string[] = [];

  if (Object.keys(body).length === 0) {
    errors.push("At least one field must be provided for update");
  }

  if (body.quantity !== undefined) {
    if (typeof body.quantity !== "number" || body.quantity <= 0) {
      errors.push("quantity must be a positive number");
    }
  }

  if (body.buyPrice !== undefined) {
    if (typeof body.buyPrice !== "number" || body.buyPrice <= 0) {
      errors.push("buyPrice must be a positive number");
    }
  }

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.length === 0) {
      errors.push("name must be a non-empty string");
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, error: errors.join("; ") });
    return;
  }

  next();
}
