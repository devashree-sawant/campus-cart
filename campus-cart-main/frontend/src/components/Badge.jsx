export default function Badge({ children, variant = 'neutral' }) {
  return <span className={`cc-badge cc-badge-${variant}`}>{children}</span>;
}
