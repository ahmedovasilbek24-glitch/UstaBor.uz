import { useState, useEffect } from 'react';
import axios from 'axios';

const PLAN_COLORS = { free:'#555A7A', basic:'#3B82F6', pro:'#6C63FF', vip:'#F59E0B' };
const PLAN_EMOJI = { free:'🆓', basic:'⚡', pro:'🚀', vip:'👑' };

export default function SubscriptionPage({ onBack }) {
  const [plans, setPlans] = useState({});
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  const [method, setMethod] = useState('click');

  useEffect(() => {
    Promise.all([
      axios.get('/api/subscription/plans'),
      axios.get('/api/subscription/my'),
    ]).then(([p, m]) => {
      setPlans(p.data.plans);
      setCurrent(m.data.subscription);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const subscribe = async (plan) => {
    if (plan === 'free') return;
    setPaying(plan);
    try {
      const r = await axios.post('/api/subscription/subscribe', { plan, method });
      if (r.data.paymentUrl) {
        window.open(r.data.paymentUrl, '_blank');
      } else {
        alert("Obuna faollashtirildi!");
      }
    } catch(e) {
      alert(e.response?.data?.message || "Xatolik yuz berdi");
    } finally { setPaying(null); }
  };

  if (loading) return <div style={{ padding:40, textAlign:'center', color:'var(--text3)' }}>Yuklanmoqda...</div>;

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'32px 24px' }}>
      <button onClick={onBack} style={{ display:'flex', alignItems:'center', gap:8, color:'var(--text2)', background:'none', border:'none', cursor:'pointer', marginBottom:32, fontSize:14, fontFamily:'DM Sans' }}>
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        Orqaga
      </button>

      <div className="fade-up" style={{ textAlign:'center', marginBottom:40 }}>
        <h2 style={{ fontFamily:'Syne', fontWeight:800, fontSize:32 }}>Obuna <span className="grad-text">Rejalari</span></h2>
        <p style={{ color:'var(--text2)', marginTop:10, fontSize:16 }}>Biznesingizga mos rejani tanlang</p>
        {current && (
          <div style={{ marginTop:16, display:'inline-flex', alignItems:'center', gap:8, background:'rgba(108,99,255,0.1)', border:'1px solid rgba(108,99,255,0.2)', borderRadius:20, padding:'6px 16px', fontSize:13 }}>
            <span>Joriy rejangiz:</span>
            <span style={{ fontFamily:'Syne', fontWeight:700, color:'#9B59F5' }}>{current.plan?.toUpperCase()}</span>
          </div>
        )}
      </div>

      {/* To'lov usuli */}
      <div className="fade-up-1" style={{ display:'flex', justifyContent:'center', gap:12, marginBottom:32 }}>
        {[{id:'click',label:'Click',emoji:'💳'},{id:'payme',label:'Payme',emoji:'📱'}].map(m => (
          <button key={m.id} onClick={() => setMethod(m.id)} style={{ padding:'10px 24px', borderRadius:14, border:'1px solid', cursor:'pointer', fontFamily:'DM Sans', fontWeight:500, fontSize:14, transition:'all 0.2s', display:'flex', alignItems:'center', gap:8, borderColor: method===m.id ? 'var(--accent)' : 'var(--border)', background: method===m.id ? 'rgba(108,99,255,0.15)' : 'transparent', color: method===m.id ? 'var(--accent)' : 'var(--text2)' }}>
            <span>{m.emoji}</span>{m.label}
          </button>
        ))}
      </div>

      {/* Plan kartalar */}
      <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
        {Object.entries(plans).map(([key, plan]) => {
          const isCurrent = current?.plan === key;
          const isPopular = key === 'pro';
          const color = PLAN_COLORS[key];
          return (
            <div key={key} className={`plan-card glass ${isPopular?'popular':''}`} style={{ padding:24, textAlign:'center', borderColor: isCurrent ? color : isPopular ? 'rgba(108,99,255,0.5)' : 'var(--border)', position:'relative' }}>
              {isPopular && <div style={{ position:'absolute', top:-12, left:'50%', transform:'translateX(-50%)', background:'linear-gradient(135deg,#6C63FF,#9B59F5)', borderRadius:20, padding:'3px 14px', fontSize:11, fontWeight:700, color:'white', whiteSpace:'nowrap' }}>MASHHUR</div>}
              {isCurrent && <div style={{ position:'absolute', top:-12, right:16, background:'rgba(16,217,160,0.2)', border:'1px solid rgba(16,217,160,0.3)', borderRadius:20, padding:'3px 10px', fontSize:10, fontWeight:700, color:'#10D9A0' }}>JORIY</div>}

              <div style={{ fontSize:36, marginBottom:12 }}>{PLAN_EMOJI[key]}</div>
              <h3 style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, color }}>{plan.name}</h3>
              <div style={{ margin:'16px 0' }}>
                {plan.price === 0
                  ? <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:28, color }}>Bepul</span>
                  : <><span style={{ fontFamily:'Syne', fontWeight:800, fontSize:28, color }}>{plan.price.toLocaleString()}</span><span style={{ fontSize:13, color:'var(--text3)' }}> UZS/oy</span></>
                }
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20, textAlign:'left' }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display:'flex', alignItems:'center', gap:8, fontSize:13, color:'var(--text2)' }}>
                    <span style={{ color, flexShrink:0 }}>✓</span>{f}
                  </div>
                ))}
              </div>
              <button
                onClick={() => subscribe(key)}
                disabled={isCurrent || paying===key || key==='free'}
                style={{ width:'100%', padding:'12px', borderRadius:12, border:'none', cursor: isCurrent||key==='free'?'default':'pointer', fontFamily:'Syne', fontWeight:700, fontSize:13, transition:'all 0.2s',
                  background: isCurrent ? 'rgba(16,217,160,0.1)' : key==='free' ? 'rgba(255,255,255,0.05)' : `linear-gradient(135deg, ${color}cc, ${color})`,
                  color: isCurrent ? '#10D9A0' : key==='free' ? 'var(--text3)' : 'white',
                  opacity: paying===key ? 0.7 : 1,
                  boxShadow: (!isCurrent && key!=='free') ? `0 4px 20px ${color}40` : 'none',
                }}>
                {paying===key ? 'Yuklanmoqda...' : isCurrent ? '✓ Joriy reja' : key==='free' ? 'Bepul' : "Obuna bo'lish"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="fade-up-3" style={{ marginTop:32, padding:20, background:'rgba(255,255,255,0.03)', borderRadius:16, border:'1px solid var(--border)' }}>
        <p style={{ fontSize:13, color:'var(--text3)', textAlign:'center', lineHeight:1.6 }}>
          💡 To'lov Click yoki Payme orqali amalga oshiriladi. Obuna avtomatik yangilanmaydi. Savollar bo'lsa: @ustabor_notify_bot ga yozing.
        </p>
      </div>
    </div>
  );
}
