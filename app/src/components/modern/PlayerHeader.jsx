/**
 * Player avatar, name and a small context line (e.g. "Hand · Dealer"). Mirrors the head of
 * the main scoring card, so the sheets that open from it read as "whose points" first.
 */
const PlayerHeader = ({ name, index = 0, label, children }) => (
  <div className="flex items-center gap-2" style={{ '--c': `var(--pc-${(Number.isInteger(index) && index >= 0 ? index : 0) % 8})` }}>
    <div className="pc-avatar" aria-hidden="true">
      {(name || '?').trim().charAt(0).toUpperCase()}
    </div>
    <div className="min-w-0 flex-1">
      <h3 className="truncate text-lg font-bold leading-tight">{name}</h3>
      {label && <span className="pc-label font-bold">{label}</span>}
    </div>
    {children}
  </div>
)

export default PlayerHeader
