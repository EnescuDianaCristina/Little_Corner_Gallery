import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PhotoList from "../components/PhotoList.jsx";
import { deletePoza, fetchPoze, updatePoza } from "../api.js";
import styles from "./PhotoPage.module.css";

export default function PhotoPage() {
  const [photo, setPhoto] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const datePoze = await fetchPoze();
        if (!ignore) {
          setPhoto(datePoze);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleToggleFavorit(id) {
    const curenta = photo.find((p) => p.id === id);
    try {
      const actualizata = await updatePoza(id, { favorit: !curenta.favorit });
      setPhoto((prev) => prev.map((p) => (p.id === id ? actualizata : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, modificari) {
    try {
      const actualizata = await updatePoza(id, modificari);
      setPhoto((prev) => prev.map((p) => (p.id === id ? actualizata : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deletePoza(id);
      setPhoto((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const favoriteCount = photo.filter((p) => p.favorit).length;

  return (
    <div className={styles.grid}>
      <Link
        to="/poze/adauga"
        className={styles.addBtn}
        aria-label="Adaugă fotografie"
        title="Adaugă fotografie"
        data-testid="add-photo"
      >
        +
      </Link>

      <section className="panel">
        <h2>Galeria mea</h2>
        <p className={styles.summary}>
          {photo.length} poze, dintre care {favoriteCount} favorite
        </p>

        {loading && (
          <p className="info" data-testid="loading">
            Se încarcă...
          </p>
        )}

        {error && (
          <p className="error" data-testid="error">
            {error}
          </p>
        )}

        {!loading && (
          <PhotoList
            photo={photo}
            onToggleFavorit={handleToggleFavorit}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </section>
    </div>
  );
}
