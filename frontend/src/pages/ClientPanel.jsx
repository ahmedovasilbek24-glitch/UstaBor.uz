import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import MastersPage from './MastersPage';
import ChatBox from '../components/ChatBox';
import PaymentModal from '../components/PaymentModal';

const CATEGORIES = [
  { name:'Elektrik', emoji:'⚡', color:'#F59E0B' },
  { name:'Santexnik', emoji:'💧', color:'#3B82F6' },
  { name:'Mebelchi', emoji:'🪑', color:'#F97316' },
  { name:'Konditsioner', emoji:'❄️', color:'#06B6D4' },
  { name:'Uy tamirlash', emoji:'🏠', color:'#10B981' },
  { name:'Tozalash', emoji:'✨', color:'#8B5CF6' },
  { name:"Bog'bon", emoji:'🌿', color:'#84CC16' },
  { name:'Haydovchi', emoji:'🚗', color:'#EC4899' },
];

export default function ClientPanel() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('home');
  const [orders, setOrders] = useState([]);
  const [orderStep, setOrderStep] = useState(1);
  const [orderData, setOrderData] = useState({ category:'', description:'', phone:'', urgency:'Keyinroq', address:'' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedMaster, setSelectedMaster] = useState(null);
  const [chatOrder, setChatOrder] = useState(null);
  const [payOrder, setPayOrder] = useState(null);

  useEffect(() => { if (tab==='orders') fetchOrders(); }, [tab]);
  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try { const r = await axios.get('/api/orders'); setOrders(r.data.orders); } catch(e){}
  };

  const submitOrder = async () => {
    setSubmitting(true);
    try {
      await axios.post('/api/orders', { ...orderData, phone: orderData.phone||user?.phone });
      setTab('orders'); fetchOrders();
      setOrderStep(1); setOrderData({ category:'', description:'', phone:'', urgency:'Keyinroq', address:'' });
      setSelectedMaster(null);
    } catch(e){ alert('Xatolik yuz berdi'); }
    finally { setSubmitting(false); }
  };

  const statusLabel = { kutilmoqda:'Kutilmoqda', qabul_qilindi:'Qabul qilindi', jarayonda:'Jarayonda', bajarildi:'Bajarildi', bekor:'Bekor' };
  const statusBadge = { kutilmoqda:'badge-amber', qabul_qilindi:'badge-purple', jarayonda:'badge-blue', bajarildi:'badge-green', bekor:'badge-red' };

  if (tab==='masters') return (
    <MastersPage
      onBack={() => setTab('home')}
      onOrder={(master) => { setSelectedMaster(master); setTab('new-order'); setOrderStep(2); setOrderData(d=>({...d, category:master.specialty||''})); }}
    />
  );

  return (
    <div style={{ minHeight:'100vh' }}>
      {/* Header */}
      <header style={{ position:'sticky', top:0, zIndex:100, background:'rgba(5,7,15,0.92)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(255,255,255,0.06)', padding:'0 24px' }}>
        <div style={{ maxWidth:950, margin:'0 auto', height:60, display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
          <Logo size="sm" />
          <nav style={{ display:'flex', gap:2 }}>
            {[['home','Bosh sahifa'],['masters','Ustalar'],['orders','Buyurtmalarim'],['new-order','+ Buyurtma']].map(([t,label]) => (
              <button key={t} onClick={() => { setTab(t); if(t==='new-order'){setOrderStep(1);setSelectedMaster(null);} }}
                style={{ padding:'7px 12px', borderRadius:10, border:'none', cursor:'pointer', fontSize:13, fontFamily:'DM Sans', fontWeight:500, transition:'all 0.2s', background: tab===t ? 'rgba(108,99,255,0.2)' : 'transparent', color: tab===t ? '#6C63FF' : '#8B90B0' }}>
                {label}
              </button>
            ))}
          </nav>
          <button onClick={logout} style={{ background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:10, padding:'7px 12px', color:'#F43F5E', cursor:'pointer', fontSize:13, fontFamily:'DM Sans' }}>Chiqish</button>
        </div>
      </header>

      <main style={{ flex:1, maxWidth:950, margin:'0 auto', width:'100%', padding:'32px 24px' }}>

        {/* HOME */}
        {tab==='home' && (
          <div>
            <div className="fade-up" style={{ marginBottom:32 }}>
              <h1 style={{ fontFamily:'Syne', fontWeight:800, fontSize:30, lineHeight:1.2 }}>
                Salom, <span className="grad-text">{user?.name?.split(' ')[0]}</span>! 👋
              </h1>
              <p style={{ color:'#8B90B0', marginTop:8, fontSize:15 }}>Qanday xizmat kerak?</p>
            </div>

            {/* Stats */}
            <div className="fade-up-1" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:28 }}>
              {[
                { label:'Aktiv', value: orders.filter(o=>!['bajarildi','bekor'].includes(o.status)).length, color:'#6C63FF' },
                { label:'Bajarildi', value: orders.filter(o=>o.status==='bajarildi').length, color:'#22D3A5' },
                { label:'Jami', value: orders.length, color:'#F59E0B' },
              ].map(s => (
                <div key={s.label} className="glass" style={{ padding:'18px', textAlign:'center' }}>
                  <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:26, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:12, color:'#555A7A', marginTop:4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Categories */}
            <h3 className="fade-up-2" style={{ fontFamily:'Syne', fontWeight:700, fontSize:13, color:'#555A7A', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:14 }}>Xizmat turi</h3>
            <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:12, marginBottom:28 }}>
              {CATEGORIES.map(cat => (
                <div key={cat.name} className="glass glass-hover" onClick={() => { setTab('new-order'); setOrderStep(2); setOrderData(d=>({...d,category:cat.name})); }}
                  style={{ padding:'18px 14px', cursor:'pointer', textAlign:'center' }}>
                  <div style={{ fontSize:30, marginBottom:8 }}>{cat.emoji}</div>
                  <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:13, color:'#F0F2FF' }}>{cat.name}</div>
                </div>
              ))}
            </div>

            <button className="fade-up-3 btn-ghost" onClick={() => setTab('masters')} style={{ width:'100%', padding:'14px', fontSize:14 }}>
              Barcha ustalarni ko'rish →
            </button>
          </div>
        )}

        {/* ORDERS */}
        {tab==='orders' && (
          <div>
            <div className="fade-up" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>Buyurtmalarim</h2>
              <button className="btn-primary" style={{ fontSize:13, padding:'10px 20px' }} onClick={() => { setTab('new-order'); setOrderStep(1); }}>+ Yangi</button>
            </div>
            {orders.length === 0 ? (
              <div className="glass" style={{ padding:48, textAlign:'center' }}>
                <div style={{ fontSize:48, marginBottom:16 }}>📋</div>
                <p style={{ color:'#555A7A' }}>Hali buyurtma yo'q</p>
                <button className="btn-primary" style={{ marginTop:16 }} onClick={() => setTab('new-order')}>Birinchi buyurtma berish</button>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {orders.map((o,i) => (
                  <div key={o._id} className={`glass fade-up-${Math.min(i%4+1,4)}`} style={{ padding:20 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12, flexWrap:'wrap' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8, flexWrap:'wrap' }}>
                          <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:16 }}>{o.category}</span>
                          <span className={`badge ${statusBadge[o.status]||'badge-amber'}`}>{statusLabel[o.status]||o.status}</span>
                        </div>
                        <p style={{ color:'#8B90B0', fontSize:14, lineHeight:1.5, marginBottom:8 }}>{o.description}</p>
                        {o.master && (
                          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:'#6C63FF' }}>
                            🔧 {o.master.name} • {o.master.specialty} • ⭐{o.master.rating||'—'}
                          </div>
                        )}
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', gap:8, alignItems:'flex-end' }}>
                        <div style={{ fontSize:11, color:'#555A7A' }}>{new Date(o.createdAt).toLocaleDateString('uz')}</div>
                        {o.price > 0 && <div style={{ fontFamily:'Syne', fontWeight:700, color:'#22D3A5' }}>{o.price.toLocaleString()} UZS</div>}

                        {/* Chat tugmasi */}
                        {o.master && (
                          <button onClick={() => setChatOrder(chatOrder?._id===o._id ? null : o)}
                            style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(108,99,255,0.12)', border:'1px solid rgba(108,99,255,0.25)', borderRadius:10, padding:'7px 12px', color:'#6C63FF', cursor:'pointer', fontSize:12, fontFamily:'DM Sans' }}>
                            💬 Chat
                          </button>
                        )}

                        {/* To'lov tugmasi */}
                        {o.status === 'qabul_qilindi' && !o.price && (
                          <button onClick={() => setPayOrder(o)}
                            style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(34,211,165,0.12)', border:'1px solid rgba(34,211,165,0.25)', borderRadius:10, padding:'7px 12px', color:'#22D3A5', cursor:'pointer', fontSize:12, fontFamily:'DM Sans' }}>
                            💳 To'lash
                          </button>
                        )}
                        {o.status === 'kutilmoqda' && o.price===0 && !o.master && (
                          <button onClick={() => setPayOrder(o)}
                            style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(34,211,165,0.12)', border:'1px solid rgba(34,211,165,0.25)', borderRadius:10, padding:'7px 12px', color:'#22D3A5', cursor:'pointer', fontSize:12, fontFamily:'DM Sans' }}>
                            💳 To'lash
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Chat oynasi */}
                    {chatOrder?._id === o._id && (
                      <div style={{ marginTop:16 }}>
                        <ChatBox orderId={o._id} otherName={o.master?.name||'Usta'} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NEW ORDER */}
        {tab==='new-order' && (
          <div style={{ maxWidth:560, margin:'0 auto' }}>
            {orderStep===1 && (
              <div className="fade-up">
                <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, marginBottom:22 }}>Kategoriya tanlang</h2>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(148px,1fr))', gap:12 }}>
                  {CATEGORIES.map(cat => (
                    <div key={cat.name} className="glass glass-hover" onClick={() => { setOrderData(d=>({...d,category:cat.name})); setOrderStep(2); }}
                      style={{ padding:'18px 14px', cursor:'pointer', textAlign:'center' }}>
                      <div style={{ fontSize:30, marginBottom:8 }}>{cat.emoji}</div>
                      <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:13 }}>{cat.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {orderStep===2 && (
              <div className="glass fade-up" style={{ padding:28 }}>
                <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, marginBottom:6 }}>Buyurtma ma'lumotlari</h2>
                {selectedMaster && (
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16, background:'rgba(108,99,255,0.1)', borderRadius:10, padding:'10px 14px' }}>
                    <span style={{ fontSize:18 }}>🔧</span>
                    <span style={{ fontSize:14, color:'#6C63FF', fontWeight:500 }}>Usta: {selectedMaster.name} • {selectedMaster.specialty}</span>
                  </div>
                )}
                <p style={{ color:'#555A7A', fontSize:13, marginBottom:22 }}>Kategoriya: <span style={{ color:'#8B90B0' }}>{orderData.category}</span></p>
                <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  <div>
                    <label style={{ fontSize:11, fontWeight:600, color:'#6C63FF', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Muammo tavsifi *</label>
                    <textarea className="ub-input" placeholder="Muammoni batafsil yozing..." value={orderData.description} onChange={e=>setOrderData(d=>({...d,description:e.target.value}))} style={{ resize:'none', height:90 }}/>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div>
                      <label style={{ fontSize:11, fontWeight:600, color:'#6C63FF', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Telefon *</label>
                      <input className="ub-input" placeholder="+998 90 ..." value={orderData.phone} onChange={e=>setOrderData(d=>({...d,phone:e.target.value}))}/>
                    </div>
                    <div>
                      <label style={{ fontSize:11, fontWeight:600, color:'#6C63FF', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Shoshilinchlik</label>
                      <select className="ub-input" value={orderData.urgency} onChange={e=>setOrderData(d=>({...d,urgency:e.target.value}))} style={{ cursor:'pointer' }}>
                        <option>Zudlik bilan</option>
                        <option>Bugun</option>
                        <option>Keyinroq</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize:11, fontWeight:600, color:'#6C63FF', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Manzil (ixtiyoriy)</label>
                    <input className="ub-input" placeholder="Ko'cha, uy raqami..." value={orderData.address} onChange={e=>setOrderData(d=>({...d,address:e.target.value}))}/>
                  </div>
                  <div style={{ display:'flex', gap:12, marginTop:6 }}>
                    <button className="btn-ghost" onClick={() => setOrderStep(1)} style={{ flex:1 }}>Orqaga</button>
                    <button className="btn-primary" onClick={submitOrder} disabled={submitting||!orderData.description} style={{ flex:2 }}>
                      {submitting ? 'Yuborilmoqda...' : 'Buyurtma berish ✓'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Payment Modal */}
      {payOrder && (
        <PaymentModal
          order={payOrder}
          onClose={() => setPayOrder(null)}
          onSuccess={() => { fetchOrders(); setPayOrder(null); }}
        />
      )}
    </div>
  );
}
