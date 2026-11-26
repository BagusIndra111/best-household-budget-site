# DanaKeluarga — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/BagusIndra111/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/BagusIndra111/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DanaKeluarga adalah perencana anggaran rumah tangga untuk Keluarga Pratama di Jakarta, November 2026 — semua angka dalam Rupiah. Enam halaman yang saling terhubung: Dasbor (ringkasan bulan, donat pengeluaran, anggaran vs realisasi, transaksi terakhir, tagihan terdekat), Transaksi (41 transaksi nyata, filter, tambah/ubah/hapus), Anggaran (8 kategori dengan peringatan lewat anggaran dan ubah anggaran), Tagihan (6 tagihan berulang Desember 2026 dengan hitung mundur dan tandai lunas), Tabungan (3 target dengan cincin progres dan tambah tabungan), dan Laporan (November vs Oktober, grafik batang, unduh CSV). Semua kontrol berfungsi dan tersimpan di localStorage; situs ini statis dan tidak memakai jaringan sama sekali.

## Run it

```sh
node serve.ts
```

Lalu buka http://localhost:8080. Untuk membangun paket penyerahan:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=pqve0qe3&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
