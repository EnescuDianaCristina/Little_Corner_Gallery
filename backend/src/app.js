import express from "express";
import cors from "cors";
import pozeRouter from "./routes/poze.js";
import categoriiRouter from "./routes/categorii.js";
import authRouter from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

app.use("/uploads", express.static("uploads"));
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
// Tot ce e sub /poze și /categorii cere un token valid
app.use("/poze", requireAuth, pozeRouter);
app.use("/categorii", requireAuth, categoriiRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

app.use((err, req, res, next) => {
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Categoria nu există" });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Poza depășește limita de 5 MB." });
  }
  if (err.name === "MulterError" || err.message?.startsWith("Format invalid.")) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Eroare internă" : err.message });
});

export default app;