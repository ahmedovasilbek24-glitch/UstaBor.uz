import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const SPECIALTIES = ['Elektrik','Santexnik','Mebelchi','Konditsioner','Uy tamirlash','Tozalash',"Bog'bon",'Haydovchi'];

export default function AuthPage() {
  const { login, register } = useAuth();
  const [view, setView] = useState('home');
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('user');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name:'',phone:'',password:'',specialty:'',location:'',district:'',experience:'',bio:'',priceFrom:'',skills:'' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleAuth = async (selectedRole) => {
    setError(''); setLoading(true);
    try {
      if (isLogin) {
        await login(form.phone, form.password);
      } else {
        const r = selectedRole || role;
        const data = { name:form.name, phone:form.phone, password:form.password, role:r };
        if (r==='master') Object.assign(data, { specialty:form.specialty, location:form.location, district:form.district, experience:Number(form.experience)||0, bio:form.bio, priceFrom:Number(form.priceFrom)||0, skills:form.skills.split(',').map(s=>s.trim()).filter(Boolean) });
        await register(data);
      }
    } catch(err) { setError(err.response?.data?.message||'Xatolik yuz berdi'); }
    finally { setLoading(false); }
  };

  if (view==='home') return (
    <div className="hero-bg grid-overlay" style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:24, position:'relative', overflow:'hidden' }}>
      {/* Floating elements */}
      <div className="float" style={{ position:'absolute', top:'15%', left:'10%', width:60, height:60, borderRadius:18, background:'rgba(108,99,255,0.15)', border:'1px solid rgba(108,99,255,0.2)', backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>⚡</div>
      <div className="float" style={{ position:'absolute', top:'25%', right:'12%', width:50, height:50, borderRadius:16, background:'rgba(16,217,160,0.12)', border:'1px solid rgba(16,217,160,0.2)', backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, animationDelay:'0.5s' }}>🔧</div>
      <div className="float" style={{ position:'absolute', bottom:'20%', left:'15%', width:44, height:44, borderRadius:14, background:'rgba(245,158,11,0.12)', border:'1px solid rgba(245,158,11,0.2)', backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, animationDelay:'1s' }}>💧</div>
      <div className="float" style={{ position:'absolute', bottom:'30%', right:'10%', width:48, height:48, borderRadius:14, background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.15)', backdropFilter:'blur(10px)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, animationDelay:'1.5s' }}>🏠</div>

      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:460, textAlign:'center' }}>
        <div className="fade-up" style={{ marginBottom:12 }}>
          <Logo size="lg" />
        </div>
        <div className="fade-up-1" style={{ marginBottom:10 }}>
          <h1 style={{ fontFamily:'Syne', fontWeight:800, fontSize:42, lineHeight:1.1, marginTop:20 }}>
            Ishonchli <span className="grad-text">ustalar</span><br/>bir teginishda
          </h1>
        </div>
        <p className="fade-up-2" style={{ color:'var(--text2)', fontSize:16, marginBottom:40, lineHeight:1.6 }}>
          O'zbekistondagi eng yaxshi professional ustalar platformasi
        </p>

        {/* Stats */}
        <div className="fade-up-3" style={{ display:'flex', justifyContent:'center', gap:32, marginBottom:40 }}>
          {[['500+','Tasdiqlangan usta'],['10K+','Bajarilgan ish'],['4.9★','O\'rtacha reyting']].map(([v,l]) => (
            <div key={l} style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--accent)' }}>{v}</div>
              <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>

        <div className="fade-up-4 glass" style={{ padding:8, borderRadius:22 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
            <button className="btn-primary" style={{ borderRadius:16, padding:'15px' }} onClick={() => { setView('auth'); setIsLogin(true); }}>Kirish</button>
            <button className="btn-ghost" style={{ borderRadius:16, padding:'15px' }} onClick={() => { setView('auth'); setIsLogin(false); setStep(1); }}>Ro'yxatdan o'tish</button>
          </div>
          <div style={{ padding:'16px 12px 8px', display:'flex', flexDirection:'column', gap:10 }}>
            {[['⚡','30 daqiqada usta topasiz'],['🛡️','Tasdiqlangan mutaxassislar'],['💬','Real-time chat']].map(([e,t]) => (
              <div key={t} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'var(--text2)' }}>
                <span style={{ fontSize:16 }}>{e}</span>{t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="hero-bg" style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:500 }}>
        <button onClick={() => { setView('home'); setStep(1); setError(''); }} style={{ display:'flex', alignItems:'center', gap:8, color:'var(--text2)', background:'none', border:'none', cursor:'pointer', marginBottom:28, fontSize:14, fontFamily:'DM Sans' }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Orqaga
        </button>

        <div className="glass fade-up" style={{ padding:36, borderRadius:28 }}>
          <div style={{ marginBottom:28 }}>
            <Logo size="sm" />
            <h2 style={{ marginTop:22, fontSize:27, fontWeight:800, fontFamily:'Syne' }}>
              {isLogin ? 'Xush kelibsiz!' : step===1 ? "Keling, tanishaylik" : 'Usta ma\'lumotlari'}
            </h2>
            <div style={{ display:'flex', gap:6, marginTop:14 }}>
              {['Kirish',"Ro'yxat"].map((label,i) => (
                <button key={label} onClick={() => { setIsLogin(i===0); setStep(1); setError(''); }}
                  style={{ fontSize:13, padding:'6px 16px', borderRadius:20, border:'none', cursor:'pointer', fontFamily:'DM Sans', fontWeight:600, transition:'all 0.2s', background: (isLogin?i===0:i===1) ? 'rgba(108,99,255,0.2)' : 'transparent', color: (isLogin?i===0:i===1) ? 'var(--accent)' : 'var(--text3)' }}>{label}</button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:14, padding:'12px 16px', color:'var(--red)', fontSize:14, marginBottom:20 }}>{error}</div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {(!isLogin && step===1) && <>
              <div><label style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Ism Familiya</label>
                <input className="ub-input" placeholder="To'liq ismingiz" value={form.name} onChange={e=>set('name',e.target.value)}/></div>
              <div><label style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Telefon</label>
                <input className="ub-input" placeholder="+998 90 123 45 67" value={form.phone} onChange={e=>set('phone',e.target.value)}/></div>
              <div><label style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Parol</label>
                <input className="ub-input" type="password" placeholder="Kamida 6 belgi" value={form.password} onChange={e=>set('password',e.target.value)}/></div>
              <p style={{ fontSize:13, color:'var(--text2)', textAlign:'center', marginTop:4 }}>Siz kimsiz?</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                {[{r:'user',e:'👤',l:'MIJOZ',c:'var(--accent)'},{r:'master',e:'🔧',l:'USTA',c:'#9B59F5'}].map(({r,e,l,c}) => (
                  <button key={r} onClick={() => r==='user' ? handleAuth('user') : (setRole('master'),setStep(2))}
                    disabled={loading}
                    style={{ padding:'18px 12px', borderRadius:18, border:'1px solid', cursor:'pointer', transition:'all 0.2s', borderColor: role===r ? c : 'var(--border)', background: role===r ? `${c}18` : 'rgba(255,255,255,0.025)', display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:32 }}>{e}</span>
                    <span style={{ fontFamily:'Syne', fontWeight:700, fontSize:13, color: role===r ? c : 'var(--text2)' }}>{l}</span>
                  </button>
                ))}
              </div>
            </>}

            {(!isLogin && step===2) && <>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Mutaxassislik</label>
                  <select className="ub-input" value={form.specialty} onChange={e=>set('specialty',e.target.value)} style={{ cursor:'pointer' }}>
                    <option value="">Tanlang</option>
                    {SPECIALTIES.map(s=><option key={s} value={s}>{s}</option>)}
                  </select></div>
                <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Tajriba (yil)</label>
                  <input className="ub-input" type="number" placeholder="5" value={form.experience} onChange={e=>set('experience',e.target.value)}/></div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Shahar</label>
                  <input className="ub-input" placeholder="Toshkent" value={form.location} onChange={e=>set('location',e.target.value)}/></div>
                <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Tuman</label>
                  <input className="ub-input" placeholder="Yunusobod" value={form.district} onChange={e=>set('district',e.target.value)}/></div>
              </div>
              <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Narx (UZS dan)</label>
                <input className="ub-input" type="number" placeholder="50000" value={form.priceFrom} onChange={e=>set('priceFrom',e.target.value)}/></div>
              <div><label style={{ fontSize:11, fontWeight:600, color:'#9B59F5', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Bio</label>
                <textarea className="ub-input" placeholder="O'zingiz haqingizda..." value={form.bio} onChange={e=>set('bio',e.target.value)} style={{ resize:'none', height:72 }}/></div>
              <div style={{ display:'flex', gap:12, marginTop:4 }}>
                <button className="btn-ghost" onClick={() => setStep(1)} style={{ flex:1 }}>Orqaga</button>
                <button className="btn-primary" onClick={() => handleAuth('master')} disabled={loading} style={{ flex:2 }}>
                  {loading ? 'Yuklanmoqda...' : "Ro'yxatdan o'tish"}
                </button>
              </div>
            </>}

            {isLogin && <>
              <div><label style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Telefon</label>
                <input className="ub-input" placeholder="+998 90 123 45 67" value={form.phone} onChange={e=>set('phone',e.target.value)}/></div>
              <div><label style={{ fontSize:11, fontWeight:600, color:'var(--accent)', textTransform:'uppercase', letterSpacing:'0.08em', display:'block', marginBottom:8 }}>Parol</label>
                <input className="ub-input" type="password" placeholder="••••••••" value={form.password} onChange={e=>set('password',e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAuth()}/></div>
              <button className="btn-primary" onClick={() => handleAuth()} disabled={loading} style={{ marginTop:4 }}>
                {loading ? 'Yuklanmoqda...' : 'Kirish →'}
              </button>
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}
