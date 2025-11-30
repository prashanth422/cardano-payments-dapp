import dotenv from "dotenv";
dotenv.config();

import app from "./app";

const PORT = process.env.PORT || 4000;

app.listen(Number(PORT), () => {
  const bf = process.env.BLOCKFROST_KEY ? String(process.env.BLOCKFROST_KEY) : undefined;
  const masked = bf ? `${bf.slice(0,7)}...${bf.slice(-6)}` : 'not configured';
  console.log(`NeuraNodePay backend listening on port ${PORT} — Blockfrost=${masked}`);
});
