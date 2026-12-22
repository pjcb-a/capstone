import Image from "next/image";
import styles from "./PortfolioHome.module.css";

export default function OrbitArtwork() {
  return (
    <div className={styles.orbitPanel} aria-hidden="true">
      <span className={styles.cornerTop} />
      <span className={styles.cornerBottom} />
      <div className={styles.orbitFloat}>
        <Image
          src="/portfolio-orbit.svg"
          alt=""
          width={520}
          height={380}
          className={styles.orbitSvg}
          unoptimized
          preload
        />
      </div>
    </div>
  );
}
