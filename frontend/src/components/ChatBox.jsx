import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

let socket = null;

export default function ChatBox({ orderId, otherName }) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!orderId) return;
    // Xabarlarni yuklash
    axios.get(`/api/chat/${orderId}`).then(r => setMessages(r.data.messages || [])).catch(() => {});

    // Socket ulanish
    socket = io('http://localhost:5000', { auth: { token } });
    socket.on('connect', () => { setConnected(true); socket.emit('join_order', orderId); });
    socket.on('disconnect', () => setConnected(false));
    socket.on('new_message', (msg) => setMessages(prev => [...prev, msg]));

    return () => { socket?.disconnect(); socket = null; };
  }, [orderId, token]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = () => {
    if (!text.trim() || !socket) return;
    socket.emit('send_message', { orderId, text: text.trim() });
    setText('');
  };

  const fmt = (date) => new Date(date).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 400, background: 'rgba(255,255,255,0.03)', borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Header */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#6C63FF" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{otherName || 'Chat'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: connected ? '#22D3A5' : '#F43F5E' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: connected ? '#22D3A5' : '#F43F5E', display: 'inline-block' }}></span>
          {connected ? 'Ulangan' : 'Ulanmoqda...'}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#555A7A', fontSize: 13, marginTop: 20 }}>
            Xabar yo'q. Birinchi xabar yozing! 💬
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.sender === user?._id || msg.sender?._id === user?._id || msg.senderName === user?.name;
          return (
            <div key={i} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth: '75%' }}>
                {!isMe && <div style={{ fontSize: 11, color: '#555A7A', marginBottom: 3, paddingLeft: 4 }}>{msg.senderName}</div>}
                <div style={{ background: isMe ? 'linear-gradient(135deg, #6C63FF, #9B59F5)' : 'rgba(255,255,255,0.07)', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px', padding: '10px 14px', color: '#F0F2FF', fontSize: 14, lineHeight: 1.5 }}>
                  {msg.text}
                </div>
                <div style={{ fontSize: 10, color: '#555A7A', marginTop: 3, textAlign: isMe ? 'right' : 'left', paddingRight: isMe ? 4 : 0, paddingLeft: isMe ? 0 : 4 }}>{fmt(msg.createdAt)}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: 8 }}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Xabar yozing..."
          style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', color: '#F0F2FF', fontSize: 14, fontFamily: 'DM Sans', outline: 'none' }}
        />
        <button onClick={send} disabled={!text.trim()} style={{ background: 'linear-gradient(135deg, #6C63FF, #9B59F5)', border: 'none', borderRadius: 12, padding: '10px 16px', cursor: 'pointer', transition: 'opacity 0.2s', opacity: text.trim() ? 1 : 0.5 }}>
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </div>
  );
}
