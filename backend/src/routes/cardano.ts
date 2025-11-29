import { Router } from "express";
import { health, accountInfo } from "../controllers/cardanoController";

const router = Router();

router.get("/health", health);
router.get("/account/:address", accountInfo);

export default router;