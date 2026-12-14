import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaPoza } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

const SELECT_POZA = `
  SELECT p.id, p.titlu, p.favorit, p.vizibilitate, p.categorie_id,
         c.nume AS categorie_nume, p.created_at
  FROM poze p
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

function mapPoza(row) {
  return { ...row, favorit: Boolean(row.favorit) };
}

async function getPoza(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_POZA} WHERE p.id = ? AND p.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapPoza(rows[0]) : null;
}

async function loadPoza(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }

  const poza = await getPoza(id, req.user.id);
  if (!poza) {
    res.status(404).json({ error: "Fotografia nu există" });
    return null;
  }

  return poza;
}

// GET /poze
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_POZA} WHERE p.user_id = ? ORDER BY p.favorit DESC, p.created_at DESC, p.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapPoza));
});

// GET /poze/:id
router.get("/:id", async (req, res) => {
  const poza = await loadPoza(req, res);
  if (poza) res.json(poza);
});

// POST /poze
router.post("/", async (req, res) => {
  const { erori, date } = valideazaPoza(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const [result] = await pool.query(
    `INSERT INTO poze (user_id, categorie_id, titlu, favorit, vizibilitate)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, date.categorie_id, date.titlu, date.favorit, date.vizibilitate]
  );

  res.status(201).json(await getPoza(result.insertId, req.user.id));
});

// PATCH /poze/:id
router.patch("/:id", async (req, res) => {
  const poza = await loadPoza(req, res);
  if (!poza) return;

  const { erori, date } = valideazaPoza(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date);
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE poze SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), poza.id, req.user.id]
  );

  res.json(await getPoza(poza.id, req.user.id));
});

// DELETE /poze/:id
router.delete("/:id", async (req, res) => {
  const poza = await loadPoza(req, res);
  if (!poza) return;

  await pool.query("DELETE FROM poze WHERE id = ? AND user_id = ?", [
    poza.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;