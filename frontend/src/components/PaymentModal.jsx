import { useState } from 'react';
import axios from 'axios';

export default function PaymentModal({ order, onClose, onSuccess }) {
  const [amount, setAmount] = useState(order?.price || '');
  const [method, setMethod] = useState('click');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async () => {
    if (!amount || amount < 1000) { setError("Miqdor kiritish shart (min 1000 so'm)"); return; }
    setLoading(true); setError('');
    try {
      const res = await axios.post('/api/payment/create', {
        orderId: order._id, amount: Number(amount), method,
      });
      if (res.data.paymentUrl) {
        window.open(res.data.paymentUrl, '_blank');
        onSuccess?.();
        onClose?.();
      } else {
        setError("To'lov sahifasi ochilmadi. API kalitlarini tekshiring.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Xatolik yuz berdi");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={e => e.target === e.currentTarget && onClose?.()}>
      <div style={{ background: '#0C0F1E', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 32, width: '100%', maxWidth: 440 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20 }}>To'lov</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B90B0', fontSize: 20 }}>✕</button>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: '#555A7A', marginBottom: 4 }}>Buyurtma</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700 }}>{order?.category}</div>
        </div>

        {error && <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 12, padding: '12px 16px', color: '#F43F5E', fontSize: 14, marginBottom: 16 }}>{error}</div>}

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#6C63FF', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 8 }}>To'lov miqdori (UZS)</label>
          <input className="ub-input" type="number" placeholder="100000" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#6C63FF', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 12 }}>To'lov usuli</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { id: 'click', label: 'Click', color: '#0066CC', emoji: '💳', desc: 'Uzcard, Humo, Visa' },
              { id: 'payme', label: 'Payme', color: '#1AC47D', emoji: '📱', desc: 'Barcha kartalar' },
            ].map(m => (
              <button key={m.id} onClick={() => setMethod(m.id)} style={{ padding: '14px', borderRadius: 14, border: `1px solid ${method === m.id ? m.color : 'rgba(255,255,255,0.08)'}`, background: method === m.id ? `${m.color}15` : 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{m.emoji}</div>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: method === m.id ? m.color : '#F0F2FF' }}>{m.label}</div>
                <div style={{ fontSize: 11, color: '#555A7A', marginTop: 3 }}>{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <button className="btn-primary" onClick={handlePay} disabled={loading} style={{ width: '100%', fontSize: 15 }}>
          {loading ? 'Yuklanmoqda...' : `${Number(amount || 0).toLocaleString()} UZS to'lash`}
        </button>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#555A7A', marginTop: 12 }}>Xavfsiz to'lov • SSL himoyalangan</p>
      </div>
    </div>
  );
}
