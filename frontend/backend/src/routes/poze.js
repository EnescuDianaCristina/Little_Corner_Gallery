import { Router } from "express";
import { parseId, valideazaPoza } from "../validation.js";

const router = Router();

let poze = [
  { id: 1, titlu: "Apus_la_mare.jpg", favorit: true, vizibilitate: "Public" },
  { id: 2, titlu: "Muntii_Bucegi.jpg", favorit: false, vizibilitate: "Private" },
  { id: 3, titlu: "City_Break.jpg", favorit: false, vizibilitate: "Shared" },
];
let nextId = 4;

function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }

  const index = poze.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Fotografia nu există" });
    return -1;
  }

  return index;
}

// GET /poze
router.get("/", (req, res) => {
  res.json(poze);
});

// GET /poze/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(poze[index]);
});

// POST /poze
router.post("/", (req, res) => {
  const { erori, date } = valideazaPoza(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const poza = { id: nextId++, ...date };
  poze.push(poza);
  res.status(201).json(poza);
});

// PATCH /poze/:id
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;

  const { erori, date } = valideazaPoza(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  poze[index] = { ...poze[index], ...date };
  res.json(poze[index]);
});

// DELETE /poze/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;

  poze.splice(index, 1);
  res.status(204).end();
});

export default router;