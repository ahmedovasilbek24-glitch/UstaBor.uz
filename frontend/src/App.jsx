import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import ClientPanel from './pages/ClientPanel';
import MasterPanel from './pages/MasterPanel';
import AdminPanel from './pages/AdminPanel';

function AppContent() {
  const { user, loading, logout } = useAuth();

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:20, background:'var(--bg)' }}>
      <div className="float" style={{ width:60, height:60, background:'linear-gradient(135deg,#6C63FF,#9B59F5)', borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 32px rgba(108,99,255,0.4)' }}>
        <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <p style={{ fontFamily:'Syne', color:'var(--text3)', fontSize:13, letterSpacing:'0.15em' }}>YUKLANMOQDA...</p>
    </div>
  );

  if (!user) return <AuthPage />;
  if (user.role === 'admin') return <AdminPanel onLogout={logout} />;
  if (user.role === 'master') return <MasterPanel />;
  return <ClientPanel />;
}

export default function App() {
  return (
    <AuthProvider>
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', width:700, height:700, borderRadius:'50%', background:'radial-gradient(circle,rgba(108,99,255,0.07) 0%,transparent 70%)', top:-200, right:-100 }}/>
        <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(155,89,245,0.05) 0%,transparent 70%)', bottom:-100, left:-100 }}/>
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(6,182,212,0.04) 0%,transparent 70%)', top:'50%', left:'30%' }}/>
      </div>
      <div style={{ position:'relative', zIndex:1 }}>
        <AppContent />
      </div>
    </AuthProvider>
  );
}
