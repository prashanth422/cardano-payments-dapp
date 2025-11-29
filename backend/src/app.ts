import express from "express";
import cors from "cors";
import helmet from "helmet";
import { json } from "express";
import routes from "./routes";
import { generalErrorHandler } from "./middleware/errorHandler";
import rateLimiter from "./middleware/rateLimiter";

const app = express();

app.use(json());
app.use(cors());
app.use(helmet());
app.use(rateLimiter);

app.use("/api", routes);

// health route
app.get("/", (_req, res) => res.json({ name: "NeuraNodePay Backend", status: "ok" }));

app.use(generalErrorHandler);

export default app;
