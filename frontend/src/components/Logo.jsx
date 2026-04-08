export default function Logo({ size = 'md' }) {
  const sizes = { sm: { wrap: 32, icon: 16, text: 18 }, md: { wrap: 44, icon: 22, text: 24 }, lg: { wrap: 64, icon: 32, text: 34 } };
  const s = sizes[size];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size === 'lg' ? 14 : 10 }}>
      <div style={{
        width: s.wrap, height: s.wrap,
        background: 'linear-gradient(135deg, #6C63FF, #9B59F5)',
        borderRadius: size === 'lg' ? 16 : 12,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(108,99,255,0.4)',
        flexShrink: 0,
      }}>
        <svg width={s.icon} height={s.icon} viewBox="0 0 24 24" fill="none">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <span style={{
        fontFamily: 'Syne, sans-serif',
        fontWeight: 800,
        fontSize: s.text,
        letterSpacing: '-0.02em',
        color: '#F0F2FF',
      }}>
        Usta<span style={{ color: '#6C63FF' }}>Bor</span>
      </span>
    </div>
  );
}
