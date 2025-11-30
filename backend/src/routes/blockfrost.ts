import { Router } from 'express';
import { getUtxos, getTxs, getTxDetail, getTxUtxos, getAddressInfo } from '../controllers/blockfrostController';

const router = Router();

// Routes: secure server-side Blockfrost proxy
// GET /api/blockfrost/address/:address/utxos
router.get('/address/:address/utxos', getUtxos);
// GET /api/blockfrost/address/:address/txs
router.get('/address/:address/txs', getTxs);
// GET /api/blockfrost/address/:address/info
router.get('/address/:address/info', getAddressInfo);
// GET /api/blockfrost/tx/:hash
router.get('/tx/:hash', getTxDetail);
// GET /api/blockfrost/tx/:hash/utxos
router.get('/tx/:hash/utxos', getTxUtxos);

export default router;
