# UstaBor Pro 2.0 🔧

Professional ustalar platformasi — mijozlar ustalarni topadi, ustalar buyurtma qabul qiladi.

## Yangi funksiyalar (v2.0)
- 💬 **Real-time Chat** — mijoz ↔ usta (Socket.io)
- 🗺️ **Google Xarita** — usta joylashuvi
- 📸 **Ish fotolari** — portfolio yuklash
- 💳 **Click & Payme** — onlayn to'lov
- 🔔 **Telegram** — yangi buyurtma bildirishnomasi

## Loyiha strukturasi
```
UstaBor/
├── backend/
│   ├── server.js          # Express + Socket.io + MongoDB
│   ├── models/            # User, Order, Message, Payment
│   ├── controllers/       # auth, orders, masters, chat, payment
│   ├── routes/            # REST API endpoints
│   ├── services/          # telegram, upload, payment
│   └── uploads/           # Yuklangan rasmlar
└── frontend/
    ├── src/
    │   ├── pages/         # AuthPage, ClientPanel, MasterPanel, MastersPage
    │   └── components/    # Logo, ChatBox, MapView, PaymentModal, PhotoGallery, StarRating
```

## Ishga tushirish

### 1. Backend
```bash
cd backend
copy .env.example .env    # .env faylini sozlang
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```

## .env sozlamalari

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ustabor
JWT_SECRET=ustabor_secret_2024
CLIENT_URL=http://localhost:3000

# Telegram (ixtiyoriy)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# Click to'lov (ixtiyoriy)
CLICK_MERCHANT_ID=your_merchant_id
CLICK_SERVICE_ID=your_service_id
CLICK_SECRET_KEY=your_secret_key

# Payme to'lov (ixtiyoriy)
PAYME_MERCHANT_ID=your_merchant_id
PAYME_SECRET_KEY=your_secret_key
```

## Telegram bot sozlash
1. @BotFather ga yozing → /newbot
2. Bot tokenini oling → .env ga qo'ying
3. @userinfobot ga yozing → chat_id oling → .env ga qo'ying

## Click/Payme sozlash
- **Click**: merchant.click.uz → API kalitlarini oling
- **Payme**: merchant.payme.uz → Merchant ID oling

## API Endpointlar
| Method | URL | Tavsif |
|--------|-----|--------|
| POST | /api/auth/register | Ro'yxatdan o'tish |
| POST | /api/auth/login | Kirish |
| GET | /api/masters | Ustalar ro'yxati |
| POST | /api/orders | Buyurtma yaratish |
| PATCH | /api/orders/:id/accept | Buyurtma qabul qilish |
| GET | /api/chat/:orderId | Chat xabarlar |
| POST | /api/payment/create | To'lov yaratish |
| POST | /api/masters/me/photos | Rasm yuklash |
