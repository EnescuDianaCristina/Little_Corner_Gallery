import PhotoCard from "./PhotoCard.jsx";
import styles from "./PhotoList.module.css";

function PhotoSort(Photolist) {
  return [...Photolist].sort((a, b) => Number(b.favorit) - Number(a.favorit));
}

export default function PhotoList({ photo, onToggleFavorit, onUpdate, onDelete }) {
  if (!photo || photo.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        Nu există nicio fotografie.
      </p>
    );
  }

  const sortedPhotos = PhotoSort(photo);

  return (
    <ul className={styles.list}>
      {sortedPhotos.map((item) => (
        <PhotoCard
          key={item.id}
          photo={item}
          onToggleFavorit={onToggleFavorit}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}