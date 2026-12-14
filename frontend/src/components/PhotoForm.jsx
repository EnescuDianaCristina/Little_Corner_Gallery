import { useRef, useState } from "react";
import { API_URL, createCategorie } from "../api.js";
import { OPTIUNI_VIZIBILITATE } from "../constants.js";
import styles from "./PhotoForm.module.css";

const TITLU_MAX = 100;
const CATEGORIE_MAX = 50;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const GOL = { titlu: "", vizibilitate: "Public", categorie_id: null, favorit: false };

export default function PhotoForm({
  categorii = [],
  initial = GOL,
  onSubmit,
  onCategorieCreated,
  submitLabel = "Adaugă",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [vizibilitate, setVizibilitate] = useState(initial.vizibilitate);
  const [categorieId, setCategorieId] = useState(initial.categorie_id ?? null);
  const [favorit, setFavorit] = useState(initial.favorit ?? false);
  const [imagine, setImagine] = useState(null);
  const [preview, setPreview] = useState(
    initial.image_url ? `${API_URL}${initial.image_url}` : null
  );
  const fileInputRef = useRef(null);

  const [extraCategorii, setExtraCategorii] = useState([]);
  const [categorieNoua, setCategorieNoua] = useState("");
  const [eroareCategorie, setEroareCategorie] = useState("");
  const [creeazaCat, setCreeazaCat] = useState(false);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  const toateCategorii = [
    ...categorii,
    ...extraCategorii.filter((ex) => !categorii.some((c) => c.id === ex.id)),
  ].sort((a, b) => a.nume.localeCompare(b.nume, "ro"));

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    setImagine(file);
    if (file) {
      setPreview(URL.createObjectURL(file));
      // Dacă titlul e gol, îl completăm automat cu numele fișierului (opțional, comod pentru user)
      if (!titlu.trim()) {
        setTitlu(file.name.slice(0, TITLU_MAX));
      }
    } else {
      setPreview(
        initial.image_url ? `${API_URL}${initial.image_url}` : null
      );
    }
  }

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul este obligatoriu.";
    if (t.length > TITLU_MAX) return `Titlul are maximum ${TITLU_MAX} de caractere.`;

    // La creare (!arataStatus), poza este obligatorie; la editare este opțională
    if (!arataStatus && !imagine) {
      return "Te rugăm să selectezi o poză.";
    }
    if (imagine && imagine.size > MAX_FILE_SIZE) {
      return "Poza depășește limita de 5 MB.";
    }
    return "";
  }

  async function handleCreateCategorie() {
    const nume = categorieNoua.trim();
    if (!nume) {
      setEroareCategorie("Introdu numele categoriei.");
      return;
    }
    if (nume.length > CATEGORIE_MAX) {
      setEroareCategorie(`Numele categoriei are maximum ${CATEGORIE_MAX} de caractere.`);
      return;
    }

    setEroareCategorie("");
    setCreeazaCat(true);
    try {
      const creata = await createCategorie(nume);
      if (onCategorieCreated) {
        onCategorieCreated(creata);
      } else {
        setExtraCategorii((prev) => [...prev, creata]);
      }
      setCategorieId(creata.id);
      setCategorieNoua("");
    } catch (err) {
      setEroareCategorie(err.message);
    } finally {
      setCreeazaCat(false);
    }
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
        imagine,
      });
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setVizibilitate(GOL.vizibilitate);
        setCategorieId(GOL.categorie_id);
        setFavorit(GOL.favorit);
        setImagine(null);
        setPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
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
        {arataStatus ? "Schimbă poza (opțional)" : "Poză"}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          data-testid="form-image"
        />
      </label>

      {preview && (
        <img
          src={preview}
          alt="Previzualizare"
          style={{ width: "100%", maxHeight: "180px", objectFit: "cover", borderRadius: "8px" }}
        />
      )}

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

      <div className={styles.categoryGroup}>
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
            {toateCategorii.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nume}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.newCategoryRow}>
          <input
            type="text"
            value={categorieNoua}
            onChange={(e) => setCategorieNoua(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreateCategorie();
              }
            }}
            placeholder="Categorie nouă..."
            maxLength={CATEGORIE_MAX}
            aria-label="Categorie nouă"
            data-testid="form-new-category"
          />
          <button
            type="button"
            className={styles.addCatBtn}
            onClick={handleCreateCategorie}
            disabled={creeazaCat}
            data-testid="form-add-category"
          >
            {creeazaCat ? "..." : "Creează"}
          </button>
        </div>

        {eroareCategorie && (
          <p className="error" data-testid="form-category-error">
            {eroareCategorie}
          </p>
        )}
      </div>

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