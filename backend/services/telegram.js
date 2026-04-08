const axios = require('axios');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

const sendMessage = async (text) => {
  if (!BOT_TOKEN || !CHAT_ID) return;
  try {
    await axios.post(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
    });
  } catch (err) {
    console.error('Telegram xato:', err.message);
  }
};

exports.notifyNewOrder = async (order, client) => {
  const text = `
🆕 <b>Yangi buyurtma!</b>

📋 <b>Kategoriya:</b> ${order.category}
📝 <b>Tavsif:</b> ${order.description}
⚡ <b>Shoshilinchlik:</b> ${order.urgency}
👤 <b>Mijoz:</b> ${client?.name || 'Noma\'lum'}
📞 <b>Telefon:</b> ${order.phone}
${order.address ? `📍 <b>Manzil:</b> ${order.address}` : ''}

🕐 <b>Vaqt:</b> ${new Date().toLocaleString('uz')}
  `.trim();
  await sendMessage(text);
};

exports.notifyOrderAccepted = async (order, master) => {
  const text = `
✅ <b>Buyurtma qabul qilindi!</b>

📋 <b>Kategoriya:</b> ${order.category}
🔧 <b>Usta:</b> ${master?.name}
📞 <b>Usta telefoni:</b> ${master?.phone}
⭐ <b>Reyting:</b> ${master?.rating || '—'}
  `.trim();
  await sendMessage(text);
};

exports.notifyNewMaster = async (user) => {
  const text = `
👷 <b>Yangi usta ro'yxatdan o'tdi!</b>

👤 <b>Ism:</b> ${user.name}
🔧 <b>Mutaxassislik:</b> ${user.specialty || '—'}
📞 <b>Telefon:</b> ${user.phone}
📍 <b>Joylashuv:</b> ${user.location || '—'}, ${user.district || '—'}
  `.trim();
  await sendMessage(text);
};
