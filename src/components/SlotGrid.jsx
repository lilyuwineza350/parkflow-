export default function SlotGrid({ slots, selected, onSelect }) {
  return <div className="slot-grid">
    {slots.map((slot) => <button
      key={slot.id}
      className={`slot-card ${slot.status === 'OCCUPIED' ? 'occupied' : 'available'} ${selected === slot.id ? 'selected' : ''}`}
      onClick={() => onSelect(slot.id)}
      aria-pressed={selected === slot.id}
    >
      <div className="slot-card-top"><strong>{slot.id}</strong><span className="slot-dot" /></div>
      <span className="slot-car">{slot.status === 'OCCUPIED' ? '🚘' : '＋'}</span>
      <span className="slot-status">{slot.status === 'OCCUPIED' ? slot.plate : 'Available'}</span>
    </button>)}
  </div>
}
