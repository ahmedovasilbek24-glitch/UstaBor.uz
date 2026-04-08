# Admin yaratish

Backend ishga tushgandan keyin PowerShell da:

```
curl -X POST http://localhost:5000/api/auth/create-admin `
  -H "Content-Type: application/json" `
  -d '{"name":"Admin","phone":"+998901234567","password":"admin123","adminSecret":"ustabor_admin_2024"}'
```

Yoki brauzerda bu URL ni ochib, admin yarating:
http://localhost:3000 → Kirish sahifasida admin telefon va parolni kiriting.

Admin panelga kirish: rol "admin" bo'lgan foydalanuvchi bilan kiring.
