import { Router } from "express";
import cardanoRoutes from "./cardano";

const router = Router();

router.use("/cardano", cardanoRoutes);

export default router;
