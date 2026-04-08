export default function StarRating({ rating = 0, count = 0, size = 14 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(rating) ? '#F59E0B' : 'none'} stroke='#F59E0B' strokeWidth="1.5">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
        </svg>
      ))}
      <span style={{ fontSize: 13, color: '#F59E0B', fontWeight: 600 }}>{rating > 0 ? rating.toFixed(1) : '—'}</span>
      {count > 0 && <span style={{ fontSize: 12, color: '#555A7A' }}>({count})</span>}
    </div>
  );
}
