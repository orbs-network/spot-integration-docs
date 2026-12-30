import styles from "@/components/site-footer.module.css";
import { SITE_LINKS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>© Orbs</span>
        {SITE_LINKS.map(({ href, title }) => (
          <a href={href} key={href} rel="noopener noreferrer" target="_blank">{title}</a>
        ))}
      </div>
    </footer>
  );
}
