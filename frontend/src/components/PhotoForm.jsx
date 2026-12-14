import { useState } from "react";
import { OPTIUNI_VIZIBILITATE } from "../constants.js";
import styles from "./PhotoForm.module.css";

const TITLU_MAX = 100;
const GOL = { titlu: "", vizibilitate: "Public", categorie_id: null, favorit: false };

export default function PhotoForm({
  categorii = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [vizibilitate, setVizibilitate] = useState(initial.vizibilitate);
  const [categorieId, setCategorieId] = useState(initial.categorie_id ?? null);
  const [favorit, setFavorit] = useState(initial.favorit ?? false);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul este obligatoriu.";
    if (t.length > TITLU_MAX) return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);

    try {
      await onSubmit({
        titlu: titlu.trim(),
        vizibilitate,
        categorie_id: categorieId,
        favorit,
      });
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setVizibilitate(GOL.vizibilitate);
        setCategorieId(GOL.categorie_id);
        setFavorit(GOL.favorit);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Sunset_Beach.jpg"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>

      <label>
        Vizibilitate
        <select
          value={vizibilitate}
          onChange={(e) => setVizibilitate(e.target.value)}
          data-testid="form-vizibilitate"
        >
          {OPTIUNI_VIZIBILITATE.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Categorie
        <select
          value={categorieId ?? ""}
          onChange={(e) =>
            setCategorieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>

      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={favorit}
            onChange={(e) => setFavorit(e.target.checked)}
            data-testid="form-favorit"
          />
          Favorită
        </label>
      )}

      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}