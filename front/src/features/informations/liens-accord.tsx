import styles from "./liens-accord.module.css";
export function LiensAccord() {
  return (
    <p className={styles.liens}>
      <a href="/confidentialite" target="_blank" rel="noopener">
        Confidentialité<span className="sr-only"> (nouvel onglet)</span>
      </a>
      <a href="/mentions-legales" target="_blank" rel="noopener">
        Mentions légales<span className="sr-only"> (nouvel onglet)</span>
      </a>
    </p>
  );
}
