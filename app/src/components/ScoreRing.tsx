interface Props {
  score: number;
}

export function ScoreRing({ score }: Props) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c;
  const stroke = score >= 85 ? 'var(--bar-valid)' : score >= 65 ? 'var(--bar-soon)' : 'var(--bar-expired)';

  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-label={`Compliance score ${score}%`}>
      <circle cx="23" cy="23" r={r} fill="none" stroke="var(--ring-track)" strokeWidth="4.5" />
      <circle
        cx="23"
        cy="23"
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="4.5"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 23 23)"
      />
    </svg>
  );
}
