import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhotoForm from "../components/PhotoForm.jsx";
import { createPoza, fetchCategorii } from "../api.js";
import styles from "./AddPhotoPage.module.css";

export default function AddPhotoPage() {
  const navigate = useNavigate();
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    fetchCategorii()
      .then((date) => {
        if (!ignore) {
          setCategorii(date);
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
  }, []);

  async function handleAdd(poza) {
    await createPoza(poza);
    navigate("/");
  }

  function handleCategorieCreated(noua) {
    setCategorii((prev) =>
      [...prev, noua].sort((a, b) => a.nume.localeCompare(b.nume, "ro"))
    );
  }

  return (
    <section className={`panel ${styles.wrap}`}>
      <Link to="/" className={styles.back}>
        Înapoi la galerie
      </Link>
      <h2>Adaugă fotografie</h2>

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
        <PhotoForm
          categorii={categorii}
          onSubmit={handleAdd}
          onCategorieCreated={handleCategorieCreated}
        />
      )}
    </section>
  );
}
