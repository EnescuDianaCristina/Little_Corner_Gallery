import { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../api.js";
import { ETICHETE_VIZIBILITATE, OPTIUNI_VIZIBILITATE } from "../constants.js";
import styles from "./PhotoCard.module.css";

export default function PhotoCard({ photo, onToggleFavorit, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [titlu, setTitlu] = useState(photo.titlu);
  const [vizibilitate, setVizibilitate] = useState(photo.vizibilitate);

  const cardClassName = photo.favorit
    ? `${styles.card} ${styles.done}`
    : styles.card;

  async function handleSave(e) {
    e.preventDefault();
    const t = titlu.trim();
    if (!t) return;

    await onUpdate(photo.id, { titlu: t, vizibilitate });
    setIsEditing(false);
  }

  function handleCancel() {
    setTitlu(photo.titlu);
    setVizibilitate(photo.vizibilitate);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li className={cardClassName} data-testid="item" data-id={photo.id}>
        <form onSubmit={handleSave} className={styles.editForm}>
          <input
            type="text"
            value={titlu}
            onChange={(e) => setTitlu(e.target.value)}
            maxLength={100}
            className={styles.editInput}
            aria-label="Editează titlul"
            data-testid="item-edit-title"
          />
          <select
            value={vizibilitate}
            onChange={(e) => setVizibilitate(e.target.value)}
            className={styles.editSelect}
            aria-label="Editează vizibilitatea"
            data-testid="item-edit-vizibilitate"
          >
            {OPTIUNI_VIZIBILITATE.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className={styles.actions}>
            <button type="submit" className="btn" data-testid="item-save">
              Salvează
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handleCancel}
              data-testid="item-cancel"
            >
              Anulează
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={cardClassName} data-testid="item" data-id={photo.id}>
      <div className={styles.main}>
        <input
          type="checkbox"
          className={styles.favCheckbox}
          checked={photo.favorit}
          onChange={() => onToggleFavorit(photo.id)}
          aria-label={`Marchează ${photo.titlu} ca favorit`}
          data-testid="item-toggle"
        />
        {photo.image_url && (
          <Link to={`/poze/${photo.id}`}>
            <img
              src={`${API_URL}${photo.image_url}`}
              alt={photo.titlu}
              style={{
                width: "56px",
                height: "56px",
                objectFit: "cover",
                borderRadius: "6px",
                flexShrink: 0,
              }}
            />
          </Link>
        )}
        <div>
          <Link
            to={`/poze/${photo.id}`}
            className={styles.title}
            data-testid="item-link"
          >
            {photo.titlu}
          </Link>
          <span className={`badge badge-${photo.vizibilitate.toLowerCase()}`}>
            {ETICHETE_VIZIBILITATE[photo.vizibilitate] || photo.vizibilitate}
          </span>
          {photo.categorie_nume && (
            <span className={styles.categorie}>{photo.categorie_nume}</span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btnEdit}
          onClick={() => setIsEditing(true)}
          aria-label={`Editează ${photo.titlu}`}
          data-testid="item-edit"
        >
          Edit
        </button>
        <button
          type="button"
          className="btn-danger"
          onClick={() => onDelete(photo.id)}
          aria-label={`Șterge ${photo.titlu}`}
          data-testid="item-delete"
        >
          Delete
        </button>
      </div>
    </li>
  );
}