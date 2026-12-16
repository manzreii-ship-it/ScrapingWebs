# IndoData Collector — Static Direct Search V1

Versi ini cocok untuk GitHub Pages: frontend statis, tanpa FastAPI, database, server, atau penyimpanan permanen.

## Deploy GitHub Pages
1. Upload seluruh isi folder ini ke root repository GitHub (bukan ZIP).
2. Buka repository → Settings → Pages.
3. Pada Build and deployment pilih **Deploy from a branch**.
4. Branch `main`, folder `/(root)`, lalu Save.
5. Tunggu proses deployment dan buka URL Pages yang diberikan GitHub.

## Sumber aktif
- Crossref Works API
- OpenAlex Works API

Hasil muncul per sumber saat respons diterima. Dedup dilakukan di memori browser selama pencarian. Tidak ada data yang disimpan.

## Batasan
- GARUDA dan berita RSS belum diaktifkan karena browser dapat memblokir permintaan lintas domain (CORS); GitHub Pages tidak menyediakan backend proxy.
- Crossref/OpenAlex menyediakan metadata, bukan jaminan akses full-text.
- Ketersediaan API dan hasil pencarian bergantung pada layanan eksternal dan koneksi pengguna.
- Ini bukan scraper yang mengakses atau melewati halaman yang dibatasi; hanya memakai API publik.
