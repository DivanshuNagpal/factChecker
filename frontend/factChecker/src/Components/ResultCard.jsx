import styles from "./ResultCard.module.css";

const VERDICT_CONFIG = {
  TRUE: { icon: "✅", className: styles.verdictTrue, label: "TRUE" },
  FALSE: { icon: "❌", className: styles.verdictFalse, label: "FALSE" },
  INSUFFICIENT: { icon: "❓", className: styles.verdictInsufficient, label: "DATA INSUFFICIENT" },
};

function ResultCard({ result }) {
  if (!result) {
    return (
      <section className={styles.card}>
        <p>No result to display yet.</p>
      </section>
    );
  }

  const { verdict, confidence, claim, reason, sources = [] } = result;
  const config = VERDICT_CONFIG[verdict] ?? VERDICT_CONFIG.INSUFFICIENT;

  return (
    <section className={styles.card}>
      <div className={`${styles.verdict} ${config.className}`}>
        {config.icon} {config.label}
      </div>

      <h2>Claim</h2>
      <p>{claim}</p>

      <h2>Confidence</h2>
      <p>{confidence}%</p>

      <h2>Reason</h2>
      <p>{reason}</p>

      <h2>Sources</h2>
      {sources.length > 0 ? (
        <ul>
          {sources.map((source, index) => (
            <li key={index}>{source}</li>
          ))}
        </ul>
      ) : (
        <p>No sources provided.</p>
      )}
    </section>
  );
}

export default ResultCard;