import Link from "next/link";
import {
  FaTiktok,
  FaInstagram,
  FaFacebook,
  //   FaWhatsapp,
  FaEnvelope,
} from "react-icons/fa6";
import styles from "./SocialLinks.module.css";

export default function SocialLinks() {
  return (
    <nav aria-label="Social media">
      <div className={styles.bar}>
        <Link
          href="https://www.tiktok.com/@autopreisscheck.de?_t=ZN-8zioOz4USSk&_r=1"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.item}
          aria-label="TikTok"
        >
          <FaTiktok className={styles.icon} />
          <span className={styles.label}>TikTok</span>
        </Link>

        <Link
          href="https://www.instagram.com/autopreisscheck.de?igsh=ODE5bWdoaHJ1Y3lt"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.item}
          aria-label="Instagram"
        >
          <FaInstagram className={styles.icon} />
          <span className={styles.label}>Instagram</span>
        </Link>

        <Link
          href="https://www.facebook.com/profile.php?id=61580850380745&rdid=mK7QFErryOHWqFzq&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1BZcCLviiH%2F#"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.item}
          aria-label="Facebook"
        >
          <FaFacebook className={styles.icon} />
          <span className={styles.label}>Facebook</span>
        </Link>

        {/* <Link
          href="https://wa.me/491622009112"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.item}
          aria-label="WhatsApp"
        >
          <FaWhatsapp className={styles.icon} />
          <span className={styles.label}>WhatsApp</span>
        </Link> */}

        <Link
          href="mailto:autopreisscheck@gmail.com"
          className={styles.item}
          aria-label="Email"
        >
          <FaEnvelope className={styles.icon} />
          <span className={styles.label}>Email</span>
        </Link>
      </div>
    </nav>
  );
}
