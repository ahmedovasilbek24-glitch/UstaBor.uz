import { useState, useEffect } from 'react';
import axios from 'axios';
import Logo from '../components/Logo';
import StarRating from '../components/StarRating';

export default function AdminPanel({ onLogout }) {
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => { fetchDashboard(); }, []);
  useEffect(() => {
    if (tab === 'users') fetchUsers();
    else if (tab === 'orders') fetchOrders();
    else if (tab === 'payments') fetchPayments();
    else if (tab === 'subscriptions') fetchSubs();
  }, [tab, roleFilter, search]);

  const fetchDashboard = async () => {
    try { const r = await axios.get('/api/admin/dashboard'); setData(r.data); } catch(e){}
    finally { setLoading(false); }
  };
  const fetchUsers = async () => {
    const r = await axios.get('/api/admin/users', { params: { role: roleFilter, search } });
    setUsers(r.data.users);
  };
  const fetchOrders = async () => {
    const r = await axios.get('/api/admin/orders');
    setOrders(r.data.orders);
  };
  const fetchPayments = async () => {
    const r = await axios.get('/api/admin/payments');
    setPayments(r.data.payments);
  };
  const fetchSubs = async () => {
    const r = await axios.get('/api/admin/subscriptions');
    setSubs(r.data.subscriptions);
  };
  const verifyMaster = async (id) => {
    await axios.patch(`/api/admin/users/${id}/verify`);
    fetchUsers();
  };
  const deleteUser = async (id) => {
    if (!window.confirm("O'chirishni tasdiqlaysizmi?")) return;
    await axios.delete(`/api/admin/users/${id}`);
    fetchUsers();
  };
  const activateSub = async (masterId, plan) => {
    await axios.post('/api/subscription/activate', { masterId, plan });
    fetchSubs();
  };

  const statusColor = { kutilmoqda:'badge-amber', qabul_qilindi:'badge-purple', jarayonda:'badge-blue', bajarildi:'badge-green', bekor:'badge-red' };

  const navItems = [
    { id:'dashboard', icon:'📊', label:'Dashboard' },
    { id:'users', icon:'👥', label:'Foydalanuvchilar' },
    { id:'orders', icon:'📋', label:'Buyurtmalar' },
    { id:'payments', icon:'💳', label:"To'lovlar" },
    { id:'subscriptions', icon:'⭐', label:'Obunalar' },
  ];

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* Sidebar */}
      <aside style={{ width:240, background:'rgba(8,11,24,0.98)', borderRight:'1px solid var(--border)', padding:'24px 16px', display:'flex', flexDirection:'column', gap:4, position:'sticky', top:0, height:'100vh', flexShrink:0 }}>
        <div style={{ marginBottom:28, padding:'0 8px' }}><Logo size="sm" /></div>
        <div style={{ fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.1em', padding:'0 8px', marginBottom:8 }}>Admin Panel</div>
        {navItems.map(item => (
          <button key={item.id} className={`nav-item ${tab===item.id?'active':''}`} onClick={() => setTab(item.id)}>
            <span style={{ fontSize:18 }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
        <div style={{ marginTop:'auto' }}>
          <button className="nav-item" onClick={onLogout} style={{ color:'var(--red)' }}>
            <span>🚪</span><span>Chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, padding:'32px 28px', overflowY:'auto', background:'var(--bg)' }}>

        {/* DASHBOARD */}
        {tab==='dashboard' && (
          <div>
            <div className="fade-up" style={{ marginBottom:28 }}>
              <h1 style={{ fontFamily:'Syne', fontWeight:800, fontSize:28 }}>Admin <span className="grad-text">Dashboard</span></h1>
              <p style={{ color:'var(--text2)', marginTop:4, fontSize:14 }}>UstaBor platformasi boshqaruv paneli</p>
            </div>
            {loading ? <div style={{ color:'var(--text3)', padding:40, textAlign:'center' }}>Yuklanmoqda...</div> : (
              <>
                <div className="fade-up-1" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:28 }}>
                  {[
                    { label:'Mijozlar', value: data?.stats?.totalUsers||0, color:'#6C63FF', emoji:'👤', bg:'rgba(108,99,255,0.1)' },
                    { label:'Ustalar', value: data?.stats?.totalMasters||0, color:'#10D9A0', emoji:'🔧', bg:'rgba(16,217,160,0.1)' },
                    { label:'Buyurtmalar', value: data?.stats?.totalOrders||0, color:'#F59E0B', emoji:'📋', bg:'rgba(245,158,11,0.1)' },
                    { label:"Daromad (UZS)", value: (data?.stats?.totalRevenue||0).toLocaleString(), color:'#9B59F5', emoji:'💰', bg:'rgba(155,89,245,0.1)' },
                  ].map(s => (
                    <div key={s.label} className="stat-card fade-up">
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                        <div>
                          <div style={{ fontSize:12, color:'var(--text3)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.08em' }}>{s.label}</div>
                          <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:26, color:s.color }}>{s.value}</div>
                        </div>
                        <div style={{ width:44, height:44, borderRadius:14, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{s.emoji}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                  {/* So'nggi buyurtmalar */}
                  <div className="glass fade-up-2" style={{ padding:20 }}>
                    <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:16 }}>So'nggi buyurtmalar</h3>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {(data?.recentOrders||[]).slice(0,6).map(o => (
                        <div key={o._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 12px', background:'rgba(255,255,255,0.03)', borderRadius:12 }}>
                          <div>
                            <div style={{ fontSize:14, fontWeight:500 }}>{o.category}</div>
                            <div style={{ fontSize:12, color:'var(--text3)' }}>{o.client?.name||'—'}</div>
                          </div>
                          <span className={`badge ${statusColor[o.status]||'badge-amber'}`}>{o.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* So'nggi ustalar */}
                  <div className="glass fade-up-3" style={{ padding:20 }}>
                    <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:16 }}>Yangi ustalar</h3>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {(data?.recentMasters||[]).slice(0,6).map(m => (
                        <div key={m._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 12px', background:'rgba(255,255,255,0.03)', borderRadius:12 }}>
                          <div>
                            <div style={{ fontSize:14, fontWeight:500 }}>{m.name}</div>
                            <div style={{ fontSize:12, color:'var(--text3)' }}>{m.specialty||'—'} • {m.phone}</div>
                          </div>
                          {m.isVerified
                            ? <span className="badge badge-green">✓</span>
                            : <button onClick={() => verifyMaster(m._id)} style={{ fontSize:11, padding:'4px 10px', borderRadius:8, background:'rgba(16,217,160,0.15)', border:'1px solid rgba(16,217,160,0.25)', color:'#10D9A0', cursor:'pointer' }}>Tasdiqlash</button>
                          }
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* USERS */}
        {tab==='users' && (
          <div>
            <div className="fade-up" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>Foydalanuvchilar</h2>
              <div style={{ display:'flex', gap:10 }}>
                <input style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:'9px 14px', color:'var(--text1)', fontSize:13, fontFamily:'DM Sans', outline:'none', width:200 }} placeholder="Qidirish..." value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&fetchUsers()}/>
                <select style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:'9px 14px', color:'var(--text1)', fontSize:13, fontFamily:'DM Sans', outline:'none', cursor:'pointer' }} value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}>
                  <option value="">Barchasi</option>
                  <option value="user">Mijozlar</option>
                  <option value="master">Ustalar</option>
                </select>
              </div>
            </div>
            <div className="glass" style={{ overflow:'hidden' }}>
              <table className="ub-table">
                <thead><tr><th>Ism</th><th>Telefon</th><th>Rol</th><th>Mutaxassislik</th><th>Reyting</th><th>Amallar</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ color:'var(--text1)', fontWeight:500 }}>{u.name}</td>
                      <td>{u.phone}</td>
                      <td><span className={`badge ${u.role==='master'?'badge-purple':'badge-blue'}`}>{u.role}</span></td>
                      <td>{u.specialty||'—'}</td>
                      <td>{u.role==='master'?<StarRating rating={u.rating||0} size={12}/>:'—'}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          {u.role==='master' && !u.isVerified && (
                            <button onClick={()=>verifyMaster(u._id)} style={{ fontSize:11, padding:'4px 10px', borderRadius:8, background:'rgba(16,217,160,0.15)', border:'1px solid rgba(16,217,160,0.25)', color:'#10D9A0', cursor:'pointer', whiteSpace:'nowrap' }}>✓ Tasdiqlash</button>
                          )}
                          <button className="btn-danger" onClick={()=>deleteUser(u._id)} style={{ padding:'4px 10px', fontSize:11 }}>O'chirish</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length===0 && <div style={{ padding:40, textAlign:'center', color:'var(--text3)' }}>Ma'lumot topilmadi</div>}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab==='orders' && (
          <div>
            <div className="fade-up" style={{ marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>Buyurtmalar</h2>
            </div>
            <div className="glass" style={{ overflow:'hidden' }}>
              <table className="ub-table">
                <thead><tr><th>Kategoriya</th><th>Mijoz</th><th>Usta</th><th>Holat</th><th>Narx</th><th>Sana</th></tr></thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o._id}>
                      <td style={{ color:'var(--text1)', fontWeight:500 }}>{o.category}</td>
                      <td>{o.client?.name||'—'}<br/><span style={{fontSize:11,color:'var(--text3)'}}>{o.client?.phone}</span></td>
                      <td>{o.master?.name||'—'}<br/><span style={{fontSize:11,color:'var(--text3)'}}>{o.master?.specialty}</span></td>
                      <td><span className={`badge ${statusColor[o.status]||'badge-amber'}`}>{o.status}</span></td>
                      <td>{o.price>0?`${o.price.toLocaleString()} UZS`:'—'}</td>
                      <td style={{fontSize:12}}>{new Date(o.createdAt).toLocaleDateString('uz')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length===0 && <div style={{ padding:40, textAlign:'center', color:'var(--text3)' }}>Buyurtmalar yo'q</div>}
            </div>
          </div>
        )}

        {/* PAYMENTS */}
        {tab==='payments' && (
          <div>
            <div className="fade-up" style={{ marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>To'lovlar</h2>
            </div>
            <div className="glass" style={{ overflow:'hidden' }}>
              <table className="ub-table">
                <thead><tr><th>Foydalanuvchi</th><th>Buyurtma</th><th>Miqdor</th><th>Usul</th><th>Holat</th><th>Sana</th></tr></thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p._id}>
                      <td style={{ color:'var(--text1)' }}>{p.userId?.name||'—'}<br/><span style={{fontSize:11,color:'var(--text3)'}}>{p.userId?.phone}</span></td>
                      <td>{p.orderId?.category||'—'}</td>
                      <td style={{ fontFamily:'Syne', fontWeight:700, color:'#10D9A0' }}>{p.amount.toLocaleString()} UZS</td>
                      <td><span className="badge badge-cyan">{p.method}</span></td>
                      <td><span className={`badge ${p.status==='paid'?'badge-green':p.status==='pending'?'badge-amber':'badge-red'}`}>{p.status}</span></td>
                      <td style={{fontSize:12}}>{new Date(p.createdAt).toLocaleDateString('uz')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {payments.length===0 && <div style={{ padding:40, textAlign:'center', color:'var(--text3)' }}>To'lovlar yo'q</div>}
            </div>
          </div>
        )}

        {/* SUBSCRIPTIONS */}
        {tab==='subscriptions' && (
          <div>
            <div className="fade-up" style={{ marginBottom:24 }}>
              <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:24 }}>Obunalar</h2>
            </div>
            <div className="glass" style={{ overflow:'hidden' }}>
              <table className="ub-table">
                <thead><tr><th>Usta</th><th>Plan</th><th>Holat</th><th>Tugash sanasi</th><th>Amallar</th></tr></thead>
                <tbody>
                  {subs.map(s => (
                    <tr key={s._id}>
                      <td style={{ color:'var(--text1)' }}>{s.master?.name||'—'}<br/><span style={{fontSize:11,color:'var(--text3)'}}>{s.master?.specialty}</span></td>
                      <td>
                        <span className={`badge ${s.plan==='vip'?'badge-amber':s.plan==='pro'?'badge-purple':s.plan==='basic'?'badge-blue':'badge-green'}`}>
                          {s.plan?.toUpperCase()}
                        </span>
                      </td>
                      <td><span className={`badge ${s.status==='active'?'badge-green':'badge-red'}`}>{s.status}</span></td>
                      <td style={{fontSize:13}}>{s.endDate?new Date(s.endDate).toLocaleDateString('uz'):'—'}</td>
                      <td>
                        <select onChange={e=>e.target.value&&activateSub(s.master?._id,e.target.value)} defaultValue="" style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:10, padding:'6px 10px', color:'var(--text1)', fontSize:12, cursor:'pointer', outline:'none' }}>
                          <option value="">Plan o'zgartir</option>
                          {['free','basic','pro','vip'].map(p=><option key={p} value={p}>{p.toUpperCase()}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {subs.length===0 && <div style={{ padding:40, textAlign:'center', color:'var(--text3)' }}>Obunalar yo'q</div>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
