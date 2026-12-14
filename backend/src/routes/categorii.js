import { Router } from "express";
import { pool } from "../db.js";
import { valideazaCategorie } from "../validation.js";

const router = Router();

// GET /categorii
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, nume FROM categorii WHERE user_id = ? ORDER BY nume",
    [req.user.id]
  );
  res.json(rows);
});

// POST /categorii
router.post("/", async (req, res) => {
  const { erori, date } = valideazaCategorie(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO categorii (user_id, nume) VALUES (?, ?)",
      [req.user.id, date.nume]
    );
    res.status(201).json({ id: result.insertId, nume: date.nume });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Categoria există deja" });
    }
    throw err;
  }
});

export default router;
