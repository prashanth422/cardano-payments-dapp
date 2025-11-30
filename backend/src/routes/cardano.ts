import { Router } from "express";
import { health, accountInfo, submitTx } from "../controllers/cardanoController";

const router = Router();

router.get("/health", health);
router.get("/account/:address", accountInfo);
router.post("/submit", submitTx);

export default router;