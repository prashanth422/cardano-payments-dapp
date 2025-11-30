import { Router } from 'express';
import { utxos, txs, tx, addressInfo, metadata } from '../controllers/blockfrostController';

const router = Router();

router.get('/utxos', utxos);
router.get('/txs', txs);
router.get('/tx/:hash', tx);
router.get('/address/:address', addressInfo);
router.get('/metadata/:txHash', metadata);

export default router;
