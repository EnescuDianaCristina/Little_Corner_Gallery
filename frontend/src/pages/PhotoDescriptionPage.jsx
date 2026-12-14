import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PhotoForm from "../components/PhotoForm.jsx";
import { API_URL, deletePoza, fetchCategorii, fetchPoza, updatePoza } from "../api.js";
import { ETICHETE_VIZIBILITATE } from "../constants.js";
import styles from "./PhotoDescriptionPage.module.css";

export default function PhotoDescriptionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;

    Promise.all([fetchPoza(id), fetchCategorii()])
      .then(([datePoza, dateCategorii]) => {
        if (!ignore) {
          setPhoto(datePoza);
          setCategorii(dateCategorii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(modificari) {
    const actualizata = await updatePoza(photo.id, modificari);
    setPhoto(actualizata);
    setEditare(false);
  }

  function handleCategorieCreated(noua) {
    setCategorii((prev) =>
      [...prev, noua].sort((a, b) => a.nume.localeCompare(b.nume, "ro"))
    );
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi "${photo.titlu}"?`)) return;
    try {
      await deletePoza(photo.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă...
      </p>
    );
  }

  if (error && !photo) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Fotografia nu a putut fi încărcată: {error}
        </p>
        <Link to="/">Înapoi la galerie</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Înapoi la galerie
      </Link>

      {editare ? (
        <>
          <h2>Editează fotografia</h2>
          <PhotoForm
            categorii={categorii}
            initial={photo}
            onSubmit={handleSave}
            onCategorieCreated={handleCategorieCreated}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button className={styles.cancel} onClick={() => setEditare(false)}>
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2 data-testid="detail-title">{photo.titlu}</h2>

          {photo.image_url && (
            <img
              src={`${API_URL}${photo.image_url}`}
              alt={photo.titlu}
              style={{
                width: "100%",
                maxHeight: "420px",
                objectFit: "contain",
                borderRadius: "10px",
                marginBottom: "1rem",
                backgroundColor: "rgba(0, 0, 0, 0.04)",
              }}
            />
          )}

          <dl className={styles.fields}>
            <dt>Vizibilitate</dt>
            <dd>
              <span className={`badge badge-${photo.vizibilitate.toLowerCase()}`}>
                {ETICHETE_VIZIBILITATE[photo.vizibilitate] || photo.vizibilitate}
              </span>
            </dd>
            <dt>Categorie</dt>
            <dd>{photo.categorie_nume ?? "Fără categorie"}</dd>
            <dt>Status</dt>
            <dd>{photo.favorit ? "Favorită ♥" : "Standard"}</dd>
            <dt>Creat la</dt>
            <dd>{new Date(photo.created_at).toLocaleString("ro-RO")}</dd>
          </dl>

          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button
              className="btn"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}