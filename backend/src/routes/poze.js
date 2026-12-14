import { Router } from "express";
import fs from "fs/promises";
import path from "path";
import { pool } from "../db.js";
import { upload } from "../upload.js";
import { parseId, valideazaPoza } from "../validation.js";

const router = Router();

const SELECT_POZA = `
  SELECT p.id, p.titlu, p.descriere, p.image_url, p.favorit, p.vizibilitate,
         p.categorie_id, c.nume AS categorie_nume, p.created_at
  FROM poze p
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

function mapPoza(row) {
  return { ...row, favorit: Boolean(row.favorit) };
}

async function deleteFileIfExists(relativeUrl) {
  if (!relativeUrl) return;
  const filePath = path.join(".", relativeUrl);
  await fs.unlink(filePath).catch(() => {});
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

async function categorieApartineUtilizatorului(categorieId, userId) {
  if (categorieId === undefined || categorieId === null) return true;
  const [rows] = await pool.query(
    "SELECT id FROM categorii WHERE id = ? AND user_id = ?",
    [categorieId, userId]
  );
  return rows.length > 0;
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
router.post("/", upload.single("image"), async (req, res) => {
  const { erori, date } = valideazaPoza(req.body ?? {});
  if (!req.file) {
    erori.push("Te rugăm să selectezi o poză.");
  }

  if (erori.length > 0) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: erori.join("; ") });
  }

  if (!(await categorieApartineUtilizatorului(date.categorie_id, req.user.id))) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: "Categoria nu există" });
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  try {
    const [result] = await pool.query(
      `INSERT INTO poze (user_id, categorie_id, titlu, descriere, image_url, favorit, vizibilitate)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        date.categorie_id,
        date.titlu,
        date.descriere ?? null,
        imageUrl,
        date.favorit,
        date.vizibilitate,
      ]
    );

    res.status(201).json(await getPoza(result.insertId, req.user.id));
  } catch (err) {
    await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }
});

async function handleUpdatePoza(req, res) {
  const poza = await loadPoza(req, res);
  if (!poza) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return;
  }

  const { erori, date } = valideazaPoza(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: erori.join("; ") });
  }

  if (!(await categorieApartineUtilizatorului(date.categorie_id, req.user.id))) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: "Categoria nu există" });
  }

  if (req.file) {
    date.image_url = `/uploads/${req.file.filename}`;
  }

  const coloane = Object.keys(date);
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  try {
    await pool.query(
      `UPDATE poze SET ${set} WHERE id = ? AND user_id = ?`,
      [...coloane.map((col) => date[col]), poza.id, req.user.id]
    );
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }

  if (req.file && poza.image_url) {
    await deleteFileIfExists(poza.image_url);
  }

  res.json(await getPoza(poza.id, req.user.id));
}

// PATCH / PUT /poze/:id
router.patch("/:id", upload.single("image"), handleUpdatePoza);
router.put("/:id", upload.single("image"), handleUpdatePoza);

// DELETE /poze/:id
router.delete("/:id", async (req, res) => {
  const poza = await loadPoza(req, res);
  if (!poza) return;

  await pool.query("DELETE FROM poze WHERE id = ? AND user_id = ?", [
    poza.id,
    req.user.id,
  ]);
  await deleteFileIfExists(poza.image_url);

  res.status(204).end();
});

export default router;