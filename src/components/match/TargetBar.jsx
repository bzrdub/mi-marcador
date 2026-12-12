export default function TargetBar({ value, target, color }) {
  const pct = Math.max(0, Math.min(100, (value / target) * 100))
  return (
    <span className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-chip" aria-hidden>
      <span className="block h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
    </span>
  )
}
