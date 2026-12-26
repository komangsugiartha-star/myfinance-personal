# MyFinance Personal

Starter frontend React + Vite + Supabase + PWA.

## 1. Konfigurasi
1. Salin `.env.example` menjadi `.env`.
2. Isi `VITE_SUPABASE_URL` dengan Project URL Supabase.
3. Isi `VITE_SUPABASE_ANON_KEY` dengan publishable/anon key dari Supabase API Keys.
4. Jangan pernah memasukkan `service_role` key ke frontend.

## 2. Jalankan lokal
```bash
npm install
npm run dev
```

## 3. Build
```bash
npm run build
```
Hasil build berada di folder `dist`.

## Catatan tahap awal
- Login/registrasi Supabase.
- Dashboard memakai view `account_balances`, `debt_balances`, `savings_balances`, dan `investment_balances`.
- Transaksi dasar pemasukan/pengeluaran, rekening, hutang, target tabungan, dan aset investasi.
- Modul pembayaran hutang, setoran tabungan, mutasi rekening, transaksi investasi, laporan periode penuh, dan sinkronisasi saldo otomatis belum diaktifkan; perlu fungsi database atomik sebelum dipakai untuk pencatatan keuangan nyata.
- Statistik pemasukan/pengeluaran pada dashboard awal memakai maksimal 30 transaksi terbaru, bukan seluruh histori.
- Untuk penggunaan produksi, tambahkan validasi relasi dan RPC transaksi atomik di database.
