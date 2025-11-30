import { Request, Response, NextFunction } from 'express';
import * as service from '../services/blockfrostService';

export async function utxos(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.query.address || req.params.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const results = await service.getUtxos(address);
    res.json(results);
  } catch (err) {
    next(err);
  }
}

export async function txs(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.query.address || req.params.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const limit = Number(req.query.limit || 20);
    const results = await service.getTxsForAddress(address, limit);
    res.json(results);
  } catch (err) {
    next(err);
  }
}

export async function tx(req: Request, res: Response, next: NextFunction) {
  try {
    const hash = String(req.query.hash || req.params.hash || '');
    if (!hash) return res.status(400).json({ error: 'tx hash required' });
    const data = await service.getTx(hash);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function addressInfo(req: Request, res: Response, next: NextFunction) {
  try {
    const address = String(req.query.address || req.params.address || '');
    if (!address) return res.status(400).json({ error: 'address required' });
    const data = await service.getAddressInfo(address);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function metadata(req: Request, res: Response, next: NextFunction) {
  try {
    const txHash = String(req.query.txHash || req.params.txHash || '');
    if (!txHash) return res.status(400).json({ error: 'txHash required' });
    const data = await service.getTxMetadata(txHash);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
