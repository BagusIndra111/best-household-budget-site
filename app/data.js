// DanaKeluarga — data benih + penyimpanan lokal.
// Semua angka dalam Rupiah. Periode aktif: November 2026, keluarga Pratama, Jakarta.
// Tanggal "hari ini" di aplikasi: 26 November 2026 (tanggal data terakhir dicatat).

const DK_TODAY = '2026-11-26';
const DK_STORAGE_KEY = 'danakeluarga-v1';

const DK_CATEGORIES = [
  { id: 'belanja',    name: 'Belanja',    color: '#0f766e', budget: 3000000 },
  { id: 'makan',      name: 'Makan',      color: '#ea580c', budget: 1200000 },
  { id: 'transport',  name: 'Transport',  color: '#2563eb', budget: 1000000 },
  { id: 'tagihan',    name: 'Tagihan',    color: '#7c3aed', budget: 2900000 },
  { id: 'pendidikan', name: 'Pendidikan', color: '#0891b2', budget: 1500000 },
  { id: 'hiburan',    name: 'Hiburan',    color: '#db2777', budget: 600000 },
  { id: 'kesehatan',  name: 'Kesehatan',  color: '#16a34a', budget: 500000 },
  { id: 'lainnya',    name: 'Lainnya',    color: '#64748b', budget: 500000 },
];

function dkSeedTransactions() {
  // [tanggal, keterangan, kategori, jumlah, jenis]
  const rows = [
    ['2026-11-01', 'Gaji bulanan — PT Maju Bersama', 'pemasukan', 10000000, 'income'],
    ['2026-11-01', 'Belanja pasar Minggu', 'belanja', 320000, 'expense'],
    ['2026-11-01', 'Bensin motor', 'transport', 150000, 'expense'],
    ['2026-11-01', 'BPJS Kesehatan', 'tagihan', 250000, 'expense'],
    ['2026-11-02', 'Warteg — makan siang', 'makan', 45000, 'expense'],
    ['2026-11-03', 'Supermarket — belanja mingguan', 'belanja', 485000, 'expense'],
    ['2026-11-03', 'SPP anak — November', 'tagihan', 750000, 'expense'],
    ['2026-11-04', 'Tol dan parkir', 'transport', 85000, 'expense'],
    ['2026-11-05', 'Usaha sampingan — jualan online', 'pemasukan', 2500000, 'income'],
    ['2026-11-05', 'Restoran keluarga', 'makan', 320000, 'expense'],
    ['2026-11-05', 'Internet rumah', 'tagihan', 350000, 'expense'],
    ['2026-11-06', 'Buku dan alat tulis', 'pendidikan', 320000, 'expense'],
    ['2026-11-07', 'Belanja pasar', 'belanja', 275000, 'expense'],
    ['2026-11-07', 'Apotek — obat dan vitamin', 'kesehatan', 125000, 'expense'],
    ['2026-11-08', 'Bensin motor', 'transport', 150000, 'expense'],
    ['2026-11-08', 'Bioskop keluarga', 'hiburan', 150000, 'expense'],
    ['2026-11-09', 'Kopi dan sarapan', 'makan', 85000, 'expense'],
    ['2026-11-10', 'Supermarket — belanja mingguan', 'belanja', 520000, 'expense'],
    ['2026-11-10', 'Listrik PLN', 'tagihan', 450000, 'expense'],
    ['2026-11-11', 'Ojek online', 'transport', 65000, 'expense'],
    ['2026-11-11', 'Servis AC', 'lainnya', 250000, 'expense'],
    ['2026-11-12', 'Makan siang kantor', 'makan', 60000, 'expense'],
    ['2026-11-13', 'Kursus bahasa Inggris anak', 'pendidikan', 650000, 'expense'],
    ['2026-11-14', 'Belanja pasar', 'belanja', 310000, 'expense'],
    ['2026-11-15', 'Bensin motor', 'transport', 150000, 'expense'],
    ['2026-11-15', 'PDAM — air', 'tagihan', 180000, 'expense'],
    ['2026-11-15', 'Langganan streaming', 'hiburan', 49000, 'expense'],
    ['2026-11-16', 'Restoran — akhir pekan', 'makan', 280000, 'expense'],
    ['2026-11-17', 'Supermarket — belanja mingguan', 'belanja', 465000, 'expense'],
    ['2026-11-17', 'Dokter gigi — kontrol', 'kesehatan', 300000, 'expense'],
    ['2026-11-18', 'Tol — perjalanan luar kota', 'transport', 70000, 'expense'],
    ['2026-11-19', 'Les privat matematika', 'pendidikan', 450000, 'expense'],
    ['2026-11-20', 'Warteg — makan siang', 'makan', 50000, 'expense'],
    ['2026-11-20', 'Cicilan motor', 'tagihan', 850000, 'expense'],
    ['2026-11-21', 'Belanja pasar', 'belanja', 295000, 'expense'],
    ['2026-11-21', 'Pulsa dan paket data', 'lainnya', 100000, 'expense'],
    ['2026-11-22', 'Bensin motor', 'transport', 150000, 'expense'],
    ['2026-11-22', 'Mainan anak', 'hiburan', 210000, 'expense'],
    ['2026-11-23', 'Makan malam keluarga', 'makan', 175000, 'expense'],
    ['2026-11-24', 'Supermarket — belanja mingguan', 'belanja', 430000, 'expense'],
    ['2026-11-25', 'Ojek online', 'transport', 55000, 'expense'],
  ];
  return rows.map((r, i) => ({
    id: 't' + (i + 1), date: r[0], desc: r[1], category: r[2], amount: r[3], type: r[4],
  }));
}

function dkSeedBills() {
  // Tagihan berulang: siklus November sudah lunas semua; yang tampil jatuh tempo Desember 2026.
  return [
    { id: 'b1', name: 'BPJS Kesehatan', detail: 'Iuran bulanan keluarga', amount: 250000, due: '2026-12-01', lastPaid: '2026-11-01', paid: false },
    { id: 'b2', name: 'SPP Anak', detail: 'Sekolah dasar — kelas 4', amount: 750000, due: '2026-12-03', lastPaid: '2026-11-03', paid: false },
    { id: 'b3', name: 'Internet Rumah', detail: 'Paket 50 Mbps', amount: 350000, due: '2026-12-05', lastPaid: '2026-11-05', paid: false },
    { id: 'b4', name: 'Listrik PLN', detail: 'Daya 1300 VA', amount: 450000, due: '2026-12-10', lastPaid: '2026-11-10', paid: false },
    { id: 'b5', name: 'PDAM', detail: 'Air bersih', amount: 180000, due: '2026-12-15', lastPaid: '2026-11-15', paid: false },
    { id: 'b6', name: 'Cicilan Motor', detail: 'Angsuran ke-14 dari 35', amount: 850000, due: '2026-12-20', lastPaid: '2026-11-20', paid: false },
  ];
}

function dkSeedGoals() {
  return [
    { id: 'g1', name: 'Dana Darurat', detail: 'Cadangan 6 bulan pengeluaran', target: 20000000, saved: 12500000, color: '#0f766e' },
    { id: 'g2', name: 'Liburan Keluarga', detail: 'Yogyakarta — libur sekolah', target: 5000000, saved: 2750000, color: '#ea580c' },
    { id: 'g3', name: 'DP Rumah', detail: 'Uang muka rumah pertama', target: 50000000, saved: 8000000, color: '#2563eb' },
  ];
}

// Realisasi Oktober 2026 untuk halaman Laporan (perbandingan bulan lalu).
const DK_LAST_MONTH = {
  label: 'Oktober 2026',
  income: 12500000,
  byCategory: {
    belanja: 3250000, makan: 1180000, transport: 940000, tagihan: 2900000,
    pendidikan: 1350000, hiburan: 520000, kesehatan: 480000, lainnya: 360000,
  },
};

function dkSeedState() {
  return {
    version: 1,
    household: 'Keluarga Pratama',
    city: 'Jakarta',
    period: 'November 2026',
    savingsTarget: 2000000,
    budgets: Object.fromEntries(DK_CATEGORIES.map((c) => [c.id, c.budget])),
    transactions: dkSeedTransactions(),
    bills: dkSeedBills(),
    goals: dkSeedGoals(),
  };
}

const DKStore = {
  state: null,
  load() {
    try {
      const raw = localStorage.getItem(DK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions)) {
          this.state = parsed;
          return this.state;
        }
      }
    } catch (e) { /* data rusak: kembali ke benih */ }
    this.state = dkSeedState();
    this.save();
    return this.state;
  },
  save() {
    try { localStorage.setItem(DK_STORAGE_KEY, JSON.stringify(this.state)); } catch (e) { /* penyimpanan penuh */ }
  },
  reset() {
    this.state = dkSeedState();
    this.save();
    return this.state;
  },
};

// ---- Hitungan ----
function dkCategoryOf(id) {
  return DK_CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#64748b' };
}

function dkTotals(state) {
  let income = 0, expense = 0, expenseCount = 0;
  const byCategory = {};
  for (const c of DK_CATEGORIES) byCategory[c.id] = 0;
  for (const t of state.transactions) {
    // Hanya transaksi periode aktif (November 2026) yang masuk hitungan bulan ini;
    // pembayaran tagihan Desember yang dicatat tetap tampil di daftar, tapi tidak
    // menambah pengeluaran November.
    if (!t.date.startsWith('2026-11')) continue;
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      expenseCount += 1;
      if (byCategory[t.category] !== undefined) byCategory[t.category] += t.amount;
    }
  }
  const budgetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  return { income, expense, expenseCount, balance: income - expense, byCategory, budgetTotal };
}

function dkLastMonthTotal() {
  return Object.values(DK_LAST_MONTH.byCategory).reduce((a, b) => a + b, 0);
}

// ---- Format ----
function dkRupiah(n) {
  return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
}

function dkTanggal(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + months[m - 1] + ' ' + y;
}

function dkHariLagi(iso) {
  const today = new Date(DK_TODAY + 'T00:00:00');
  const due = new Date(iso + 'T00:00:00');
  return Math.round((due - today) / 86400000);
}
