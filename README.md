# 🦉 TaskOwl

**Kişisel İş Takip Uygulaması** - Cross-platform task yönetimi, gruplar, öncelikler ve Telegram bildirimleri.

![Status](https://img.shields.io/badge/status-development-yellow)
![Version](https://img.shields.io/badge/version-0.1.0-blue)

## ✨ Özellikler

- 📝 **Task Yönetimi** - Ekle, düzenle, sil, tamamla
- 📁 **Gruplar/Projeler** - İşleri kategorize et
- 🎯 **Öncelik Seviyeleri** - Düşük, Orta, Yüksek, Acil
- 📅 **Deadline Takibi** - Hedef bitiş tarihleri
- 🔔 **Telegram Bildirimleri** - Yaklaşan deadline hatırlatmaları
- 🏷️ **Etiketler** - Esnek tag sistemi
- 📊 **İstatistikler** - Verimlilik takibi
- 🌙 **Dark Theme** - Göz dostu arayüz
- 🌐 **Cross-Platform** - Mac, Windows, Mobil (web tabanlı)

## 🛠️ Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS (styling)

**Backend:**
- Node.js + Express
- SQLite (better-sqlite3)
- Telegram Bot API

## 🚀 Kurulum

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Tarayıcıda aç
```
http://localhost:5173
```

## 📱 Uzaktan Erişim

Tailscale ile her yerden erişim:
```bash
cd frontend && npm run dev -- --host
```

Sonra: `http://100.x.x.x:5173`

## 📁 Proje Yapısı

```
taskowl/
├── backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/
│   │   │   ├── tasks.js
│   │   │   └── groups.js
│   │   └── services/
│   │       ├── database.js
│   │       └── telegram.js
│   └── data/
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── pages/
│   │   └── hooks/
│   └── tailwind.config.js
└── README.md
```

## 🎯 Roadmap

- [x] Proje yapısı
- [x] Task CRUD (oluştur, oku, güncelle, sil)
- [x] Grup yönetimi (kategoriler)
- [x] Öncelik sistemi (low/medium/high/urgent)
- [x] Deadline takibi
- [x] Telegram bildirimleri
- [ ] Drag & drop sıralama
- [ ] Filtreleme & arama
- [ ] Takvim görünümü
- [ ] Claude AI ile akıllı öneriler

## 👨‍💻 Geliştirici

**Alfred** 🎩 (with Paşa)

---

*🦉 TaskOwl - "İşlerini takip et, hayatını düzenle"*
