import { useEffect, useRef } from 'react';

export default function MapView({ location, district, name, height = 300 }) {
  const mapRef = useRef(null);
  const query = encodeURIComponent(`${name || ''} ${district || ''} ${location || ''} O'zbekiston`);

  // Google Maps Embed API (API key shart emas basic embed uchun)
  const mapSrc = `https://maps.google.com/maps?q=${query}&output=embed&z=14`;

  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', height }}>
      <iframe
        ref={mapRef}
        src={mapSrc}
        width="100%"
        height={height}
        style={{ border: 0, display: 'block' }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={`${name} joylashuvi`}
      />
    </div>
  );
}
