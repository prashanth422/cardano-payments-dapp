import { Request, Response, NextFunction } from 'express';
import * as service from '../services/blockfrostService';

/**
 * Controller: blockfrostController
 * Provides server-side proxy endpoints for the frontend to safely call Blockfrost.
 *
 * Example Test:
 * GET http://localhost:4000/api/blockfrost/address/<addr>/txs
 * Should return latest transactions for an address (server-side uses BLOCKFROST_KEY)
 */

export async function getUtxos(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.params.address || req.query.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const data = await service.fetchUtxos(address);
    return res.json(data);
  } catch (err: any) {
    return next(err);
  }
}

export async function getTxs(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.params.address || req.query.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const limit = Number(req.query.limit || req.params.limit || 20);
    const data = await service.fetchTxs(address, limit);
    return res.json(data);
  } catch (err: any) {
    return next(err);
  }
}

export async function getTxDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const hash = String(req.params.hash || req.query.hash || '');
    if (!hash) return res.status(400).json({ error: 'tx hash required' });
    const data = await service.fetchTx(hash);
    return res.json(data);
  } catch (err: any) {
    return next(err);
  }
}

export async function getTxUtxos(req: Request, res: Response, next: NextFunction) {
  try {
    const hash = String(req.params.hash || req.query.hash || '');
    if (!hash) return res.status(400).json({ error: 'tx hash required' });
    const data = await service.fetchTxUtxos(hash);
    return res.json(data);
  } catch (err: any) {
    return next(err);
  }
}

export async function getAddressInfo(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.params.address || req.query.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const data = await service.fetchAddressInfo(address);
    return res.json(data);
  } catch (err: any) {
    return next(err);
  }
}
