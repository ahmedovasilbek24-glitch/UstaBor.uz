import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import StarRating from '../components/StarRating';
import ChatBox from '../components/ChatBox';
import PhotoGallery from '../components/PhotoGallery';

export default function MasterPanel() {
  const { user, logout, setUser } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [accepting, setAccepting] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [chatOrder, setChatOrder] = useState(null);
  const [profile, setProfile] = useState({
    bio: user?.bio||'', location: user?.location||'', district: user?.district||'',
    specialty: user?.specialty||'', experience: user?.experience||0,
    priceFrom: user?.priceFrom||0, responseTime: user?.responseTime||'~30 daqiqa',
    skills: user?.skills?.join(', ')||'',
  });

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try { const r = await axios.get('/api/orders'); setOrders(r.data.orders); }
    catch(e){} finally { setLoading(false); }
  };

  const accept = async (id) => {
    setAccepting(id);
    try { await axios.patch(`/api/orders/${id}/accept`); fetchOrders(); }
    catch(e){ alert(e.response?.data?.message||'Xatolik'); }
    finally { setAccepting(null); }
  };

  const toggleOnline = async () => {
    try {
      const r = await axios.patch('/api/masters/me/toggle-online');
      setUser(u => ({...u, isOnline: r.data.isOnline}));
    } catch(e){}
  };

  const saveProfile = async () => {
    try {
      const data = { ...profile, skills: profile.skills.split(',').map(s=>s.trim()).filter(Boolean), experience: Number(profile.experience), priceFrom: Number(profile.priceFrom) };
      const r = await axios.patch('/api/auth/profile', data);
      setUser(r.data.user);
      setEditMode(false);
    } catch(e){ alert('Saqlashda xatolik'); }
  };

  const refreshUser = async () => {
    const r = await axios.get('/api/auth/me');
    setUser(r.data.user);
  };

  const initials = (name) => name ? name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) : '??';
  const statusLabel = { kutilmoqda:'Kutilmoqda', qabul_qilindi:'Qabul qilindi', jarayonda:'Jarayonda', bajarildi:'Bajarildi', bekor:'Bekor' };
  const statusBadge = { kutilmoqda:'badge-amber', qabul_qilindi:'badge-purple', jarayonda:'badge-blue', bajarildi:'badge-green', bekor:'badge-red' };
  const earnings = orders.filter(o=>o.status==='bajarildi').reduce((s,o)=>s+(o.price||0),0);
  const newOrders = orders.filter(o=>o.status==='kutilmoqda');
  const myJobs = orders.filter(o=>o.status!=='kutilmoqda');

  return (
    <div style={{ minHeight:'100vh' }}>
      {/* Header */}
      <header style={{ position:'sticky', top:0, zIndex:100, background:'rgba(5,7,15,0.92)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(255,255,255,0.06)', padding:'0 24px' }}>
        <div style={{ maxWidth:1050, margin:'0 auto', height:60, display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
          <Logo size="sm" />
          <nav style={{ display:'flex', gap:2 }}>
            {[['dashboard','Dashboard'],['orders','Ishlar'],['profile','Profil']].map(([t,label]) => (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding:'7px 13px', borderRadius:10, border:'none', cursor:'pointer', fontSize:13, fontFamily:'DM Sans', fontWeight:500, transition:'all 0.2s', background: tab===t ? 'rgba(155,89,245,0.2)' : 'transparent', color: tab===t ? '#9B59F5' : '#8B90B0' }}>
                {label}
                {t==='dashboard' && newOrders.length > 0 && <span style={{ marginLeft:6, background:'#F43F5E', borderRadius:10, padding:'1px 6px', fontSize:10, color:'white', fontWeight:700 }}>{newOrders.length}</span>}
              </button>
            ))}
          </nav>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <button onClick={toggleOnline} style={{ display:'flex', alignItems:'center', gap:6, background: user?.isOnline ? 'rgba(34,211,165,0.1)' : 'rgba(255,255,255,0.05)', border:`1px solid ${user?.isOnline ? 'rgba(34,211,165,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius:10, padding:'7px 12px', color: user?.isOnline ? '#22D3A5' : '#8B90B0', cursor:'pointer', fontSize:13, fontFamily:'DM Sans', fontWeight:500 }}>
              {user?.isOnline ? <><span className="online-dot"></span>Onlayn</> : <>⚫ Offlayn</>}
            </button>
            <button onClick={logout} style={{ background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:10, padding:'7px 12px', color:'#F43F5E', cursor:'pointer', fontSize:13, fontFamily:'DM Sans' }}>Chiqish</button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth:1050, margin:'0 auto', padding:'32px 24px' }}>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div>
            <div className="fade-up" style={{ marginBottom:28 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:28 }}>Salom, <span className="grad-text">{user?.name?.split(' ')[0]}</span>! 🔧</h2>
              <p style={{ color:'#8B90B0', marginTop:4 }}>{user?.specialty||'Usta'} • {user?.district||user?.location||'Toshkent'}</p>
            </div>

            {/* Stats */}
            <div className="fade-up-1" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:32 }}>
              {[
                { label:'Yangi', value: newOrders.length, color:'#6C63FF', emoji:'📋' },
                { label:'Bajarildi', value: user?.completedJobs||0, color:'#22D3A5', emoji:'✅' },
                { label:'Reyting', value: user?.rating ? user.rating.toFixed(1) : '—', color:'#F59E0B', emoji:'⭐' },
                { label:'Daromad', value: earnings>0 ? `${(earnings/1000).toFixed(0)}K` : '0', color:'#9B59F5', emoji:'💰' },
              ].map(s => (
                <div key={s.label} className="glass" style={{ padding:'18px 16px', textAlign:'center' }}>
                  <div style={{ fontSize:22, marginBottom:6 }}>{s.emoji}</div>
                  <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:24, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:11, color:'#555A7A', marginTop:4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* New orders */}
            <div className="fade-up-2">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:18 }}>Yangi buyurtmalar</h3>
                {newOrders.length > 0 && <span className="badge badge-red">{newOrders.length} ta yangi</span>}
              </div>
              {loading ? (
                <div style={{ textAlign:'center', padding:40, color:'#555A7A' }}>Yuklanmoqda...</div>
              ) : newOrders.length === 0 ? (
                <div className="glass" style={{ padding:40, textAlign:'center' }}>
                  <div style={{ fontSize:40, marginBottom:12 }}>🎯</div>
                  <p style={{ color:'#555A7A' }}>Hozircha yangi buyurtmalar yo'q</p>
                  <p style={{ color:'#555A7A', fontSize:13, marginTop:6 }}>Onlayn holatga o'ting — buyurtmalar keladi!</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {newOrders.map((o,i) => (
                    <div key={o._id} className={`glass fade-up-${Math.min(i+1,4)}`} style={{ padding:20 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16, flexWrap:'wrap' }}>
                        <div style={{ flex:1 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, flexWrap:'wrap' }}>
                            <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:17 }}>{o.category}</span>
                            <span className={`badge ${o.urgency==='Zudlik bilan'?'badge-red':'badge-amber'}`}>{o.urgency}</span>
                            <span style={{ fontSize:12, color:'#555A7A' }}>{new Date(o.createdAt).toLocaleDateString('uz')}</span>
                          </div>
                          <p style={{ color:'#8B90B0', fontSize:14, lineHeight:1.6, marginBottom:10 }}>{o.description}</p>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:12 }}>
                            {o.client?.name && <span style={{ fontSize:13, color:'#6C63FF' }}>👤 {o.client.name}</span>}
                            {o.phone && <span style={{ fontSize:13, color:'#8B90B0' }}>📞 {o.phone}</span>}
                            {o.address && <span style={{ fontSize:13, color:'#8B90B0' }}>📍 {o.address}</span>}
                          </div>
                        </div>
                        <button onClick={() => accept(o._id)} disabled={accepting===o._id}
                          className="btn-primary" style={{ padding:'12px 20px', fontSize:13, flexShrink:0, background:'linear-gradient(135deg,#9B59F5,#6C63FF)' }}>
                          {accepting===o._id ? '...' : 'Qabul qilish'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDERS / ISHLAR */}
        {tab === 'orders' && (
          <div>
            <div className="fade-up" style={{ marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>Mening ishlarim</h2>
            </div>
            {myJobs.length === 0 ? (
              <div className="glass" style={{ padding:48, textAlign:'center' }}>
                <div style={{ fontSize:48, marginBottom:12 }}>🛠️</div>
                <p style={{ color:'#555A7A' }}>Hali qabul qilingan ish yo'q</p>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {myJobs.map((o,i) => (
                  <div key={o._id} className={`glass fade-up-${Math.min(i%4+1,4)}`} style={{ padding:20 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12, flexWrap:'wrap' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8, flexWrap:'wrap' }}>
                          <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:16 }}>{o.category}</span>
                          <span className={`badge ${statusBadge[o.status]||'badge-amber'}`}>{statusLabel[o.status]||o.status}</span>
                        </div>
                        <p style={{ fontSize:14, color:'#8B90B0', marginBottom:8 }}>{o.description}</p>
                        {o.client && <p style={{ fontSize:13, color:'#6C63FF' }}>👤 {o.client.name} • 📞 {o.client.phone}</p>}
                        {o.address && <p style={{ fontSize:13, color:'#8B90B0', marginTop:4 }}>📍 {o.address}</p>}
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8, alignItems:'flex-end' }}>
                        {o.price > 0 && <div style={{ fontFamily:'Syne', fontWeight:700, color:'#22D3A5', fontSize:16 }}>{o.price.toLocaleString()} UZS</div>}
                        <button onClick={() => setChatOrder(chatOrder?._id===o._id ? null : o)}
                          style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(108,99,255,0.15)', border:'1px solid rgba(108,99,255,0.3)', borderRadius:10, padding:'8px 14px', color:'#6C63FF', cursor:'pointer', fontSize:13, fontFamily:'DM Sans', fontWeight:500 }}>
                          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                          Chat
                        </button>
                      </div>
                    </div>

                    {/* Chat oynasi */}
                    {chatOrder?._id === o._id && (
                      <div style={{ marginTop:16 }}>
                        <ChatBox orderId={o._id} otherName={o.client?.name||'Mijoz'} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFIL */}
        {tab === 'profile' && (
          <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20, alignItems:'start' }}>
            {/* Chap panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="glass fade-up" style={{ padding:24, textAlign:'center' }}>
                <div style={{ width:76, height:76, borderRadius:20, background:'linear-gradient(135deg,#9B59F5,#6C63FF)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize:24, color:'white', margin:'0 auto 14px' }}>
                  {initials(user?.name)}
                </div>
                <h3 style={{ fontFamily:'Syne', fontWeight:800, fontSize:18 }}>{user?.name}</h3>
                <p style={{ color:'#8B90B0', fontSize:13, marginTop:4 }}>{user?.specialty||'Usta'}</p>
                <div style={{ marginTop:10 }}><StarRating rating={user?.rating||0} count={user?.ratingCount||0} /></div>
                <p style={{ fontSize:13, color:'#555A7A', marginTop:6 }}>{user?.phone}</p>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:16 }}>
                  <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'10px 6px', textAlign:'center' }}>
                    <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, color:'#9B59F5' }}>{user?.completedJobs||0}</div>
                    <div style={{ fontSize:10, color:'#555A7A' }}>Ish</div>
                  </div>
                  <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'10px 6px', textAlign:'center' }}>
                    <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, color:'#F59E0B' }}>{user?.experience||0}</div>
                    <div style={{ fontSize:10, color:'#555A7A' }}>Yil</div>
                  </div>
                </div>
              </div>

              {/* Ma'lumotlar */}
              <div className="glass fade-up-1" style={{ padding:18 }}>
                <h4 style={{ fontFamily:'Syne', fontWeight:700, fontSize:13, marginBottom:12, color:'#8B90B0', textTransform:'uppercase', letterSpacing:'0.08em' }}>Kontakt</h4>
                {[
                  { icon:'📍', label: user?.location ? `${user.location}${user.district?', '+user.district:''}` : '—' },
                  { icon:'⏱', label: user?.responseTime||'~30 daqiqa' },
                  { icon:'💰', label: user?.priceFrom ? `${user.priceFrom.toLocaleString()} UZS dan` : 'Kelishamiz' },
                ].map((item,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 0', borderBottom: i<2 ? '1px solid rgba(255,255,255,0.05)' : 'none', fontSize:13, color:'#8B90B0' }}>
                    <span>{item.icon}</span><span>{item.label}</span>
                  </div>
                ))}
                {user?.skills?.length > 0 && (
                  <div style={{ marginTop:12, display:'flex', flexWrap:'wrap', gap:6 }}>
                    {user.skills.map(s => <span key={s} className="badge badge-purple" style={{ fontSize:10 }}>{s}</span>)}
                  </div>
                )}
              </div>
            </div>

            {/* O'ng panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {/* Profil tahrirlash */}
              <div className="glass fade-up-1" style={{ padding:24 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                  <h3 style={{ fontFamily:'Syne', fontWeight:800, fontSize:18 }}>Profil ma'lumotlari</h3>
                  {!editMode
                    ? <button className="btn-ghost" onClick={() => setEditMode(true)} style={{ padding:'8px 16px', fontSize:13 }}>Tahrirlash</button>
                    : <div style={{ display:'flex', gap:8 }}>
                        <button className="btn-ghost" onClick={() => setEditMode(false)} style={{ padding:'8px 16px', fontSize:13 }}>Bekor</button>
                        <button className="btn-primary" onClick={saveProfile} style={{ padding:'8px 16px', fontSize:13 }}>Saqlash</button>
                      </div>
                  }
                </div>
                {user?.bio && !editMode && <p style={{ color:'#8B90B0', lineHeight:1.7, marginBottom:16, fontSize:14 }}>{user.bio}</p>}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  {[
                    { key:'specialty', label:'Mutaxassislik', type:'text', placeholder:'Elektrik' },
                    { key:'location', label:'Shahar', type:'text', placeholder:'Toshkent' },
                    { key:'district', label:'Tuman', type:'text', placeholder:'Yunusobod' },
                    { key:'experience', label:'Tajriba (yil)', type:'number', placeholder:'5' },
                    { key:'priceFrom', label:'Narx (UZS dan)', type:'number', placeholder:'50000' },
                    { key:'responseTime', label:'Javob vaqti', type:'text', placeholder:'~30 daqiqa' },
                  ].map(field => (
                    <div key={field.key}>
                      <label style={{ fontSize:11, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:6 }}>{field.label}</label>
                      {editMode
                        ? <input className="ub-input" type={field.type} placeholder={field.placeholder} value={profile[field.key]} onChange={e => setProfile(p=>({...p,[field.key]:e.target.value}))} style={{ padding:'10px 12px', fontSize:13 }}/>
                        : <div style={{ fontSize:14, color:'#8B90B0', padding:'8px 0' }}>{user?.[field.key]||'—'}</div>
                      }
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:12 }}>
                  <label style={{ fontSize:11, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:6 }}>Bio</label>
                  {editMode
                    ? <textarea className="ub-input" placeholder="O'zingiz haqingizda..." value={profile.bio} onChange={e=>setProfile(p=>({...p,bio:e.target.value}))} style={{ resize:'none', height:70, fontSize:13 }}/>
                    : <div style={{ fontSize:14, color:'#8B90B0', lineHeight:1.6 }}>{user?.bio||'—'}</div>
                  }
                </div>
                <div style={{ marginTop:12 }}>
                  <label style={{ fontSize:11, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:6 }}>Ko'nikmalar (vergul bilan)</label>
                  {editMode
                    ? <input className="ub-input" placeholder="Elektr montaj, Kabel, Panel..." value={profile.skills} onChange={e=>setProfile(p=>({...p,skills:e.target.value}))} style={{ padding:'10px 12px', fontSize:13 }}/>
                    : <div style={{ fontSize:14, color:'#8B90B0' }}>{user?.skills?.join(', ')||'—'}</div>
                  }
                </div>
              </div>

              {/* Ish fotolari */}
              <div className="glass fade-up-2" style={{ padding:24 }}>
                <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:16 }}>📸 Ish fotolari</h3>
                <p style={{ fontSize:13, color:'#555A7A', marginBottom:14 }}>Mijozlar ko'rishi uchun ish natijalaringizni qo'shing</p>
                <PhotoGallery photos={user?.workPhotos||[]} canUpload={true} onUpdate={async () => { const r = await axios.get('/api/auth/me'); setUser(r.data.user); }} />
              </div>

              {/* Sharhlar */}
              {user?.reviews?.length > 0 && (
                <div className="glass fade-up-3" style={{ padding:24 }}>
                  <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:16 }}>⭐ Sharhlar ({user.reviews.length})</h3>
                  <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                    {user.reviews.slice(-5).reverse().map((r,i) => (
                      <div key={i} style={{ background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'12px 14px' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                          <span style={{ fontWeight:600, fontSize:14 }}>{r.clientName}</span>
                          <StarRating rating={r.rating} size={13} />
                        </div>
                        {r.comment && <p style={{ fontSize:13, color:'#8B90B0', lineHeight:1.5 }}>{r.comment}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
// Subscription export already in file - this is intentional
