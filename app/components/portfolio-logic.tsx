import Link from "next/link";
import PortfolioFolio from "./portfolio-folio";
import styles from "./portfolio-door.module.css";

export default function PortfolioLogic() {
  return (
    <div className={styles.logicPage}>
      <nav className={styles.logicNav} aria-label="Portfolio">
        <Link href="/">← Home</Link>
        <Link href="/door-studies">Compare sketches</Link>
      </nav>
      <header className={styles.logicHeader}>
        <h1>Logic</h1>
      </header>
      <div className={styles.logicProjects}>
        <PortfolioFolio word="Logic" />
      </div>
    </div>
  );
}
