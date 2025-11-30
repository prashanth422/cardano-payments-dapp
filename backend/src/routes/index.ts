import { Router } from "express";
import cardanoRoutes from "./cardano";
import blockfrostRoutes from "./blockfrost";

const router = Router();

router.use("/cardano", cardanoRoutes);
router.use("/blockfrost", blockfrostRoutes);

export default router;
