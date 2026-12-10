import express from "express";
import cors from "cors";
import productRoutes from "./routes/productRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", app: "AmazOFF API" });
});

app.use("/api", productRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AmazOFF API rodando em http://localhost:${PORT}/api`);
});