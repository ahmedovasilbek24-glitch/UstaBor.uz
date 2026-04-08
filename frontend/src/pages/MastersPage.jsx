import { useState, useEffect } from 'react';
import axios from 'axios';
import StarRating from '../components/StarRating';
import MapView from '../components/MapView';
import PhotoGallery from '../components/PhotoGallery';

const SPECIALTIES = ['Barchasi','Elektrik','Santexnik','Mebelchi','Konditsioner','Uy tamirlash','Tozalash','Bog\'bon','Haydovchi'];

export default function MastersPage({ onBack, onOrder }) {
  const [masters, setMasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Barchasi');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchMasters(); }, [filter]);

  const fetchMasters = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'Barchasi') params.specialty = filter;
      if (search) params.search = search;
      const res = await axios.get('/api/masters', { params });
      setMasters(res.data.masters);
    } catch(e) {} finally { setLoading(false); }
  };

  const initials = (name) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2) : '??';
  const colors = ['#6C63FF','#22D3A5','#F59E0B','#F43F5E','#3B82F6','#EC4899'];
  const getColor = (name) => colors[name?.charCodeAt(0) % colors.length] || '#6C63FF';

  if (selected) return (
    <MasterDetail master={selected} onBack={() => setSelected(null)} onOrder={onOrder} initials={initials} getColor={getColor} />
  );

  return (
    <div style={{ padding:'24px', maxWidth:900, margin:'0 auto' }}>
      <div className="fade-up" style={{ display:'flex', alignItems:'center', gap:12, marginBottom:28 }}>
        <button onClick={onBack} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, padding:'10px 14px', color:'#8B90B0', cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontSize:14, fontFamily:'DM Sans' }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Orqaga
        </button>
        <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:22 }}>Ustalar</h2>
        <span style={{ fontSize:13, color:'#555A7A' }}>{masters.length} ta</span>
      </div>

      <div className="fade-up-1" style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <input style={{ flex:1, minWidth:200, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'10px 14px', color:'#F0F2FF', fontSize:14, fontFamily:'DM Sans', outline:'none' }}
          placeholder="Usta ismi bo'yicha qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key==='Enter' && fetchMasters()}
        />
        <button className="btn-primary" style={{ padding:'10px 20px', fontSize:13 }} onClick={fetchMasters}>Qidirish</button>
      </div>

      <div className="fade-up-2" style={{ display:'flex', gap:8, marginBottom:24, flexWrap:'wrap' }}>
        {SPECIALTIES.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding:'7px 16px', borderRadius:20, border:'1px solid', fontSize:13, cursor:'pointer', fontFamily:'DM Sans', fontWeight:500, transition:'all 0.2s', borderColor: filter===s ? '#6C63FF' : 'rgba(255,255,255,0.08)', background: filter===s ? 'rgba(108,99,255,0.2)' : 'transparent', color: filter===s ? '#6C63FF' : '#8B90B0' }}>{s}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:60, color:'#555A7A' }}>Yuklanmoqda...</div>
      ) : masters.length === 0 ? (
        <div className="glass" style={{ padding:60, textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
          <p style={{ color:'#555A7A' }}>Ustalar topilmadi</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:16 }}>
          {masters.map((m, i) => (
            <div key={m._id} className={`glass glass-hover fade-up-${Math.min(i%4+1,4)}`} onClick={() => setSelected(m)}
              style={{ padding:24, cursor:'pointer', position:'relative', overflow:'hidden' }}>
              {m.isVerified && <div style={{ position:'absolute', top:16, right:16 }}><span className="badge badge-green" style={{ fontSize:10 }}>✓ Tasdiqlangan</span></div>}

              {/* Ish fotosi preview */}
              {m.workPhotos?.length > 0 && (
                <div style={{ height:100, borderRadius:12, overflow:'hidden', marginBottom:14, position:'relative' }}>
                  <img src={`http://localhost:5000${m.workPhotos[0]}`} alt="Ish" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  {m.workPhotos.length > 1 && <div style={{ position:'absolute', bottom:6, right:6, background:'rgba(0,0,0,0.7)', borderRadius:8, padding:'2px 8px', fontSize:11, color:'white' }}>+{m.workPhotos.length-1}</div>}
                </div>
              )}

              <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:14 }}>
                <div style={{ width:48, height:48, borderRadius:14, background:`linear-gradient(135deg, ${getColor(m.name)}, ${getColor(m.name)}88)`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize:16, color:'white', flexShrink:0 }}>
                  {initials(m.name)}
                </div>
                <div>
                  <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:15 }}>{m.name}</div>
                  <div style={{ fontSize:12, color:'#8B90B0' }}>{m.specialty || 'Usta'}</div>
                </div>
              </div>

              <StarRating rating={m.rating} count={m.ratingCount} />

              <div style={{ marginTop:12, display:'flex', flexWrap:'wrap', gap:8 }}>
                {m.district && <span style={{ fontSize:12, color:'#8B90B0' }}>📍 {m.district}</span>}
                {m.experience > 0 && <span style={{ fontSize:12, color:'#8B90B0' }}>• {m.experience} yil</span>}
                {m.isOnline && <span style={{ fontSize:12, color:'#22D3A5', display:'flex', alignItems:'center', gap:4 }}><span className="online-dot" style={{ width:6,height:6 }}></span> Onlayn</span>}
              </div>

              {m.priceFrom > 0 && (
                <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize:13, color:'#8B90B0' }}>Dan: </span>
                  <span style={{ fontFamily:'Syne', fontWeight:700, color:'#22D3A5' }}>{m.priceFrom.toLocaleString()}</span>
                  <span style={{ fontSize:12, color:'#555A7A' }}> UZS</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MasterDetail({ master: m, onBack, onOrder, initials, getColor }) {
  return (
    <div style={{ padding:'24px', maxWidth:700, margin:'0 auto' }}>
      <button onClick={onBack} style={{ display:'flex', alignItems:'center', gap:8, color:'#8B90B0', background:'none', border:'none', cursor:'pointer', marginBottom:24, fontSize:14, fontFamily:'DM Sans' }}>
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        Ustalar ro'yxati
      </button>

      <div className="glass fade-up" style={{ padding:28, marginBottom:16 }}>
        <div style={{ display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap' }}>
          <div style={{ width:80, height:80, borderRadius:22, background:`linear-gradient(135deg, ${getColor(m.name)}, ${getColor(m.name)}88)`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize:26, color:'white', flexShrink:0 }}>
            {initials(m.name)}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>{m.name}</h2>
              {m.isOnline && <span className="badge badge-green"><span className="online-dot" style={{width:6,height:6}}></span> Onlayn</span>}
              {m.isVerified && <span className="badge badge-purple">✓ Tasdiqlangan</span>}
            </div>
            <p style={{ color:'#8B90B0', marginTop:4, fontSize:15 }}>{m.specialty || 'Usta'}</p>
            <div style={{ marginTop:10 }}><StarRating rating={m.rating} count={m.ratingCount} size={16} /></div>
          </div>
        </div>

        {m.bio && <p style={{ marginTop:20, color:'#8B90B0', lineHeight:1.7, fontSize:15 }}>{m.bio}</p>}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px, 1fr))', gap:12, marginTop:24 }}>
          {[
            { label:'Tajriba', value: m.experience > 0 ? `${m.experience} yil` : '—' },
            { label:'Bajarilgan', value: `${m.completedJobs||0} ish` },
            { label:'Javob', value: m.responseTime||'~30 min' },
            { label:'Narx', value: m.priceFrom > 0 ? `${m.priceFrom.toLocaleString()}+` : 'Kelishamiz' },
          ].map(item => (
            <div key={item.label} style={{ background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'14px 16px' }}>
              <div style={{ fontSize:11, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>{item.label}</div>
              <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:15 }}>{item.value}</div>
            </div>
          ))}
        </div>

        {(m.location || m.phone) && (
          <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:8 }}>
            {m.location && <div style={{ display:'flex', alignItems:'center', gap:8, color:'#8B90B0', fontSize:14 }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {m.location}{m.district ? `, ${m.district}` : ''}
            </div>}
            {m.phone && <div style={{ display:'flex', alignItems:'center', gap:8, color:'#8B90B0', fontSize:14 }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.07h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/></svg>
              {m.phone}
            </div>}
          </div>
        )}

        {m.skills?.length > 0 && (
          <div style={{ marginTop:20 }}>
            <div style={{ fontSize:12, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:10 }}>Ko'nikmalar</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {m.skills.map(s => <span key={s} className="badge badge-purple">{s}</span>)}
            </div>
          </div>
        )}

        <button className="btn-primary" onClick={() => onOrder(m)} style={{ width:'100%', marginTop:24, fontSize:15 }}>
          Bu ustaga buyurtma berish →
        </button>
      </div>

      {/* Xarita */}
      {(m.location || m.district) && (
        <div className="glass" style={{ padding:20, marginBottom:16 }}>
          <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:14, fontSize:16 }}>📍 Joylashuv</h3>
          <MapView location={m.location} district={m.district} name={m.name} height={220} />
        </div>
      )}

      {/* Ish fotolari */}
      {m.workPhotos?.length > 0 && (
        <div className="glass" style={{ padding:20, marginBottom:16 }}>
          <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:14, fontSize:16 }}>📸 Ish fotolari ({m.workPhotos.length})</h3>
          <PhotoGallery photos={m.workPhotos} />
        </div>
      )}

      {/* Sharhlar */}
      {m.reviews?.length > 0 && (
        <div className="glass" style={{ padding:24 }}>
          <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:16 }}>⭐ Sharhlar ({m.reviews.length})</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {m.reviews.map((r, i) => (
              <div key={i} style={{ background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'14px 16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontWeight:600, fontSize:14 }}>{r.clientName||'Foydalanuvchi'}</span>
                  <StarRating rating={r.rating} size={13} />
                </div>
                {r.comment && <p style={{ fontSize:14, color:'#8B90B0', lineHeight:1.5 }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
