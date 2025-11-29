import { Request, Response, NextFunction } from "express";
import * as cardanoService from "../services/cardanoService";

export async function health(_req: Request, res: Response, next: NextFunction) {
  try {
    const ok = await cardanoService.health();
    return res.json({ healthy: ok });
  } catch (err) {
    next(err);
  }
}

export async function accountInfo(req: Request, res: Response, next: NextFunction) {
  const address = req.params.address;
  try {
    const account = await cardanoService.getAccountInfo(address);
    return res.json(account);
  } catch (err) {
    next(err);
  }
}
