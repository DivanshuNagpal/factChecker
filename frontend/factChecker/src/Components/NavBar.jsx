import { useState } from "react";
import styles from "./NavBar.module.css";

function NavBar() {
    const [isDark, setIsDark] = useState(false);
  return (
    <header className={styles.navWrapper}>
      <nav className={styles.navBar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🛡️</span>
          <span>FactChecker</span>
        </div>

        <div className={styles.navLinks}>
          {/* <a href="#">About</a>
          <span>|</span> */}
          <a href="#">GitHub</a>
          <span>|</span>
          <button 
            className={styles.toggle}
            onClick={()=>setIsDark(!isDark)}
          >
            {isDark ? "🌙":"☀️"}
          </button>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;