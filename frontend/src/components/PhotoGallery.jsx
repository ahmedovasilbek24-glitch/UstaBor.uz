import { useState, useRef } from 'react';
import axios from 'axios';

export default function PhotoGallery({ photos = [], canUpload = false, onUpdate }) {
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState(null);
  const fileRef = useRef(null);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('photo', file);
      await axios.post('/api/masters/me/photos', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onUpdate?.();
    } catch (err) { alert('Rasm yuklanmadi'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const handleDelete = async (photoUrl) => {
    if (!window.confirm('Rasmni o\'chirmoqchimisiz?')) return;
    try {
      await axios.delete('/api/masters/me/photos', { data: { photoUrl } });
      onUpdate?.();
    } catch { alert('O\'chirishda xatolik'); }
  };

  if (photos.length === 0 && !canUpload) return null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
        {photos.map((url, i) => (
          <div key={i} style={{ position: 'relative', aspectRatio: '1', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }}
            onClick={() => setSelected(url)}>
            <img src={`http://localhost:5000${url}`} alt={`Ish ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {canUpload && (
              <button onClick={e => { e.stopPropagation(); handleDelete(url); }}
                style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(244,63,94,0.9)', border: 'none', borderRadius: 8, padding: '4px 8px', color: 'white', cursor: 'pointer', fontSize: 12 }}>✕</button>
            )}
          </div>
        ))}

        {canUpload && (
          <div onClick={() => fileRef.current?.click()}
            style={{ aspectRatio: '1', borderRadius: 12, border: '2px dashed rgba(108,99,255,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', gap: 6, transition: 'all 0.2s', background: uploading ? 'rgba(108,99,255,0.1)' : 'transparent' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,99,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {uploading ? (
              <div style={{ fontSize: 12, color: '#6C63FF' }}>Yuklanmoqda...</div>
            ) : (
              <>
                <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                <span style={{ fontSize: 12, color: '#6C63FF' }}>Rasm qo'shish</span>
              </>
            )}
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />

      {/* Lightbox */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
          onClick={() => setSelected(null)}>
          <button style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 12, padding: '10px 16px', color: 'white', cursor: 'pointer', fontSize: 16 }} onClick={() => setSelected(null)}>✕</button>
          <img src={`http://localhost:5000${selected}`} alt="Katta ko'rinish" style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: 16, objectFit: 'contain' }} onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
