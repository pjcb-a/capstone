import Image from "next/image";
import styles from "./PortfolioHome.module.css";

export default function OrbitArtwork() {
  return (
    <div className={styles.orbitPanel} aria-hidden="true">
      <span className={styles.cornerTop} />
      <span className={styles.cornerBottom} />
      <div className={styles.orbitFloat}>
        <Image
          src="/portfolio-orbit.webp"
          alt=""
          width={1040}
          height={760}
          sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1152px) 45vw, 520px"
          quality={85}
          className={styles.orbitSvg}
          preload
        />
      </div>
    </div>
  );
}
