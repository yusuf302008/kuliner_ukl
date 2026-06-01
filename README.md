# 🍽️ Kuliner Frontend — Next.js

Frontend untuk Kuliner Backend API menggunakan **Next.js 14 + TypeScript + Tailwind CSS**.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Fonts**: Playfair Display + DM Sans (Google Fonts)

---

## 🚀 Cara Menjalankan

### 1. Install dependencies
```bash
npm install
```

### 2. Setup environment
```bash
cp .env.example .env.local
# Edit .env.local jika backend berjalan di port/host berbeda
```

Default backend URL: `http://localhost:3000`

### 3. Pastikan backend sudah berjalan
```bash
# Di folder backend:
npm run start:dev
```

### 4. Jalankan frontend
```bash
npm run dev
# Buka http://localhost:3001
```

> Next.js otomatis memakai port 3001 jika 3000 sudah dipakai backend.

---

## 📁 Struktur Proyek

```
src/
├── app/
│   ├── login/          # Halaman login
│   ├── register/       # Halaman registrasi
│   ├── menu/           # Halaman menu (customer)
│   ├── cart/           # Keranjang belanja
│   ├── orders/         # Pesanan saya (customer)
│   └── admin/
│       ├── orders/     # Kelola pesanan (admin)
│       ├── menus/      # Kelola menu (admin)
│       └── categories/ # Kelola kategori (admin)
├── components/
│   ├── layout/Navbar   # Navigasi utama
│   └── ui/             # Komponen UI reusable
├── hooks/
│   ├── useAuth.tsx     # Context auth (login/logout/user)
│   └── useCart.tsx     # Context keranjang belanja
├── lib/
│   └── api.ts          # Axios client + semua API calls
└── types/
    └── index.ts        # TypeScript types (sesuai Prisma schema)
```

---

## 👥 Fitur Per Role

### CUSTOMER
- Register & Login
- Browse menu dengan filter kategori & pencarian
- Tambah/hapus item ke keranjang
- Checkout dengan pilihan metode pembayaran (Cash/Transfer)
- Lihat riwayat pesanan

### ADMIN
- Login
- Kelola pesanan: lihat semua, update status (PENDING → PROCESSING → DONE / CANCELLED)
- Kelola menu: CRUD + toggle ketersediaan
- Kelola kategori: CRUD

---

## 🔑 Auth

- Token JWT disimpan di `localStorage`
- Auto-redirect ke `/login` jika token expired (401)
- Role-based routing: Admin diarahkan ke `/admin/orders`, Customer ke `/menu`
