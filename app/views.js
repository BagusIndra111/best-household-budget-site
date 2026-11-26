// DanaKeluarga — perender halaman (mengembalikan string HTML).

function dkEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function dkCategoryOptions(selected) {
  return DK_CATEGORIES.map((c) =>
    '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + c.name + '</option>'
  ).join('');
}

// ---------- Dashboard ----------
function viewDashboard(state) {
  const t = dkTotals(state);
  const savingDone = t.balance >= state.savingsTarget;
  const segments = DK_CATEGORIES
    .map((c) => ({ label: c.name, value: t.byCategory[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 8);
  const upcoming = [...state.bills]
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, 3);
  const budgetRows = DK_CATEGORIES.map((c) => ({
    label: c.name, spent: t.byCategory[c.id] || 0, budget: state.budgets[c.id], color: c.color,
  }));

  return ''
    + '<section class="page-head"><h1>Dasbor</h1>'
    + '<p>' + dkEscape(state.household) + ' · ' + dkEscape(state.city) + ' · ' + dkEscape(state.period)
    + ' · diperbarui 26 Nov 2026</p></section>'
    + '<section class="cards">'
    + '<article class="card stat"><span class="stat-label">Pemasukan</span><strong class="stat-value income">' + dkRupiah(t.income) + '</strong><span class="stat-note">Gaji Rp 10.000.000 + usaha Rp 2.500.000</span></article>'
    + '<article class="card stat"><span class="stat-label">Pengeluaran</span><strong class="stat-value expense">' + dkRupiah(t.expense) + '</strong><span class="stat-note">Dari ' + t.expenseCount + ' transaksi bulan ini</span></article>'
    + '<article class="card stat"><span class="stat-label">Sisa</span><strong class="stat-value">' + dkRupiah(t.balance) + '</strong><span class="stat-note">Target tabungan ' + dkRupiah(state.savingsTarget) + ' · ' + (savingDone ? 'tercapai' : 'belum tercapai') + '</span></article>'
    + '<article class="card stat"><span class="stat-label">Anggaran terpakai</span><strong class="stat-value">' + (100 * t.expense / Math.max(1, t.budgetTotal)).toFixed(0) + '%</strong><span class="stat-note">dari total anggaran ' + dkRupiah(t.budgetTotal) + '</span></article>'
    + '</section>'
    + '<section class="grid-2">'
    + '<article class="card"><h2>Pengeluaran per kategori</h2>' + dkDonut(segments) + dkDonutLegend(segments) + '</article>'
    + '<article class="card"><h2>Anggaran vs realisasi</h2>' + dkBudgetBars(budgetRows)
    + '<p class="card-link"><a href="#/anggaran">Lihat dan ubah anggaran →</a></p></article>'
    + '</section>'
    + '<section class="grid-2">'
    + '<article class="card"><h2>Transaksi terakhir</h2>'
    + '<table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>'
    + recent.map((x) => '<tr><td>' + dkTanggal(x.date) + '</td><td>' + dkEscape(x.desc) + '</td><td>' + (x.type === 'income' ? 'Pemasukan' : dkCategoryOf(x.category).name) + '</td><td class="num ' + (x.type === 'income' ? 'income' : 'expense') + '">' + (x.type === 'income' ? '+' : '−') + ' ' + dkRupiah(x.amount) + '</td></tr>').join('')
    + '</tbody></table><p class="card-link"><a href="#/transaksi">Semua transaksi →</a></p></article>'
    + '<article class="card"><h2>Tagihan terdekat</h2>'
    + '<ul class="bill-mini">' + upcoming.map((b) => {
        const d = dkHariLagi(b.due);
        return '<li><div><strong>' + dkEscape(b.name) + '</strong><span>' + dkRupiah(b.amount) + ' · jatuh tempo ' + dkTanggal(b.due) + '</span></div><span class="pill">' + d + ' hari lagi</span></li>';
      }).join('') + '</ul>'
    + '<p class="card-link"><a href="#/tagihan">Semua tagihan →</a></p></article>'
    + '</section>';
}

// ---------- Transaksi ----------
function viewTransaksi(state, query) {
  const q = (query.get('cari') || '').trim().toLowerCase();
  const cat = query.get('kategori') || '';
  const type = query.get('jenis') || '';
  let rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (cat) rows = rows.filter((x) => x.category === cat);
  if (type) rows = rows.filter((x) => x.type === type);
  if (q) rows = rows.filter((x) => x.desc.toLowerCase().includes(q) || dkCategoryOf(x.category).name.toLowerCase().includes(q));
  const t = dkTotals(state);

  return ''
    + '<section class="page-head"><h1>Transaksi</h1>'
    + '<p>' + rows.length + ' dari ' + state.transactions.length + ' transaksi · pemasukan ' + dkRupiah(t.income) + ' · pengeluaran ' + dkRupiah(t.expense) + '</p></section>'
    + '<section class="card"><h2>Tambah transaksi</h2>'
    + '<form id="form-tambah" class="form-grid">'
    + '<label>Tanggal<input type="date" name="date" value="2026-11-26" required></label>'
    + '<label>Keterangan<input type="text" name="desc" placeholder="cth. Belanja pasar" maxlength="80" required></label>'
    + '<label>Kategori<select name="category">' + dkCategoryOptions('belanja') + '</select></label>'
    + '<label>Jenis<select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>'
    + '<label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label>'
    + '<button type="submit" class="btn primary">Tambah</button>'
    + '</form><p class="hint">Transaksi baru langsung masuk tabel, mengubah total, dan tersimpan di peramban ini.</p></section>'
    + '<section class="card"><h2>Daftar transaksi</h2>'
    + '<form id="form-filter" class="filter-row">'
    + '<input type="search" name="cari" placeholder="Cari keterangan…" value="' + dkEscape(query.get('cari') || '') + '">'
    + '<select name="kategori"><option value="">Semua kategori</option>' + dkCategoryOptions(cat) + '</select>'
    + '<select name="jenis"><option value="">Pemasukan + pengeluaran</option>'
    + '<option value="expense"' + (type === 'expense' ? ' selected' : '') + '>Pengeluaran</option>'
    + '<option value="income"' + (type === 'income' ? ' selected' : '') + '>Pemasukan</option></select>'
    + '<button type="submit" class="btn">Terapkan</button>'
    + '<button type="button" class="btn ghost" data-action="reset-filter">Bersihkan</button>'
    + '</form>'
    + (rows.length === 0
        ? '<p class="empty">Tidak ada transaksi yang cocok dengan filter ini.</p>'
        : '<div class="table-wrap"><table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>'
        + rows.map((x) => '<tr><td>' + dkTanggal(x.date) + '</td><td>' + dkEscape(x.desc) + '</td><td>'
        + (x.type === 'income' ? 'Pemasukan' : dkCategoryOf(x.category).name) + '</td>'
        + '<td class="num ' + (x.type === 'income' ? 'income' : 'expense') + '">' + (x.type === 'income' ? '+' : '−') + ' ' + dkRupiah(x.amount) + '</td>'
        + '<td class="num"><button class="btn small" data-action="edit-transaksi" data-id="' + x.id + '">Ubah</button> '
        + '<button class="btn small danger" data-action="hapus-transaksi" data-id="' + x.id + '">Hapus</button></td></tr>').join('')
        + '</tbody></table></div>')
    + '</section>'
    + '<p class="page-foot"><button class="btn ghost" data-action="reset-data">Kembalikan data awal November 2026</button></p>';
}

// ---------- Anggaran ----------
function viewAnggaran(state) {
  const t = dkTotals(state);
  const rows = DK_CATEGORIES.map((c) => {
    const spent = t.byCategory[c.id] || 0;
    const budget = state.budgets[c.id];
    const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
    const over = spent > budget;
    return '<article class="card budget-card">'
      + '<div class="budget-head"><h3>' + c.name + '</h3><span class="budget-pct ' + (over ? 'over-text' : '') + '">' + pct.toFixed(0) + '%</span></div>'
      + '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct.toFixed(1) + '%;background:' + c.color + '"></div></div>'
      + '<p class="budget-nums">' + dkRupiah(spent) + ' dari ' + dkRupiah(budget)
      + (over ? ' · <strong class="over-text">lewat ' + dkRupiah(spent - budget) + '</strong>' : ' · sisa ' + dkRupiah(budget - spent)) + '</p>'
      + '<form class="budget-form" data-category="' + c.id + '">'
      + '<label>Ubah anggaran <input type="number" name="budget" min="0" step="50000" value="' + budget + '" aria-label="Anggaran ' + c.name + '"></label>'
      + '<button type="submit" class="btn small">Simpan</button></form></article>';
  }).join('');
  const overCount = DK_CATEGORIES.filter((c) => (t.byCategory[c.id] || 0) > state.budgets[c.id]).length;

  return ''
    + '<section class="page-head"><h1>Anggaran</h1>'
    + '<p>Total anggaran ' + dkRupiah(t.budgetTotal) + ' · terpakai ' + dkRupiah(t.expense) + ' (' + (100 * t.expense / Math.max(1, t.budgetTotal)).toFixed(0) + '%) · '
    + (overCount === 0 ? 'tidak ada kategori yang lewat anggaran' : overCount + ' kategori lewat anggaran') + '</p></section>'
    + (overCount > 0
        ? '<div class="alert">Perhatian: ' + DK_CATEGORIES.filter((c) => (t.byCategory[c.id] || 0) > state.budgets[c.id]).map((c) => c.name).join(', ')
        + ' sudah melewati anggaran bulan ini. Pertimbangkan menaikkan anggaran atau menahan belanja di kategori itu.</div>'
        : '')
    + '<section class="grid-budget">' + rows + '</section>'
    + '<p class="page-foot">Anggaran yang diubah langsung tersimpan dan mengubah dasbor serta laporan.</p>';
}

// ---------- Tagihan ----------
function viewTagihan(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const totalUnpaid = unpaid.reduce((a, b) => a + b.amount, 0);
  const totalPaid = paid.reduce((a, b) => a + b.amount, 0);
  const item = (b) => {
    const d = dkHariLagi(b.due);
    const when = b.paid ? 'Lunas' : d === 0 ? 'Jatuh tempo hari ini' : d < 0 ? 'Terlambat ' + (-d) + ' hari' : d + ' hari lagi';
    return '<article class="card bill-card' + (b.paid ? ' paid' : '') + '">'
      + '<div class="bill-main"><h3>' + dkEscape(b.name) + '</h3><p>' + dkEscape(b.detail) + '</p>'
      + '<p class="bill-meta">Terakhir dibayar ' + dkTanggal(b.lastPaid) + ' · jatuh tempo ' + dkTanggal(b.due) + '</p></div>'
      + '<div class="bill-side"><strong>' + dkRupiah(b.amount) + '</strong><span class="pill ' + (b.paid ? 'paid' : (d <= 5 ? 'soon' : '')) + '">' + when + '</span>'
      + '<button class="btn small' + (b.paid ? ' ghost' : ' primary') + '" data-action="toggle-tagihan" data-id="' + b.id + '">'
      + (b.paid ? 'Batalkan lunas' : 'Tandai lunas') + '</button></div></article>';
  };

  return ''
    + '<section class="page-head"><h1>Tagihan</h1>'
    + '<p>Tagihan berulang Desember 2026 · belum dibayar ' + dkRupiah(totalUnpaid) + ' (' + unpaid.length + ' tagihan) · sudah lunas ' + dkRupiah(totalPaid) + '</p></section>'
    + '<section><h2 class="section-title">Belum dibayar</h2>'
    + (unpaid.length === 0 ? '<p class="empty">Semua tagihan Desember sudah lunas. Bagus!</p>' : unpaid.sort((a, b) => (a.due < b.due ? -1 : 1)).map(item).join(''))
    + '</section>'
    + (paid.length > 0 ? '<section><h2 class="section-title">Sudah lunas</h2>' + paid.sort((a, b) => (a.due < b.due ? -1 : 1)).map(item).join('') + '</section>' : '')
    + '<p class="page-foot">Menandai lunas mencatat tagihan itu ke daftar transaksi bulan Desember dan tersimpan di peramban ini.</p>';
}

// ---------- Tabungan ----------
function viewTabungan(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    return '<article class="card goal-card">'
      + '<div class="goal-head"><h3>' + dkEscape(g.name) + '</h3><span class="goal-pct">' + pct.toFixed(1).replace('.', ',') + '%</span></div>'
      + '<p class="goal-detail">' + dkEscape(g.detail) + '</p>'
      + '<div class="ring-wrap">' + dkGoalRing(g, pct) + '</div>'
      + '<p class="goal-nums">' + dkRupiah(g.saved) + ' dari ' + dkRupiah(g.target) + ' · kurang ' + dkRupiah(Math.max(0, g.target - g.saved)) + '</p>'
      + '<form class="goal-form" data-goal="' + g.id + '">'
      + '<label>Tambah tabungan <input type="number" name="amount" min="1000" step="1000" placeholder="100000" aria-label="Jumlah untuk ' + dkEscape(g.name) + '"></label>'
      + '<button type="submit" class="btn small primary">Tambah</button></form></article>';
  }).join('');

  return ''
    + '<section class="page-head"><h1>Tabungan</h1>'
    + '<p>Total terkumpul ' + dkRupiah(totalSaved) + ' dari target ' + dkRupiah(totalTarget) + ' · sisa bulan ini ' + dkRupiah(dkTotals(state).balance) + ' bisa ditabung</p></section>'
    + '<section class="grid-goals">' + cards + '</section>'
    + '<p class="page-foot">Menambah tabungan langsung memperbarui progres dan tersimpan di peramban ini.</p>';
}

function dkGoalRing(g, pct) {
  const r = 52, circ = 2 * Math.PI * r;
  const len = (pct / 100) * circ;
  return '<svg viewBox="0 0 130 130" class="ring" role="img" aria-label="' + dkEscape(g.name) + ' ' + pct.toFixed(0) + ' persen">'
    + '<circle cx="65" cy="65" r="' + r + '" fill="none" stroke="#e2e8f0" stroke-width="13"/>'
    + '<circle cx="65" cy="65" r="' + r + '" fill="none" stroke="' + g.color + '" stroke-width="13" stroke-linecap="round"'
    + ' stroke-dasharray="' + len.toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 65 65)"/>'
    + '<text x="65" y="70" text-anchor="middle" class="ring-pct">' + pct.toFixed(0) + '%</text></svg>';
}

// ---------- Laporan ----------
function viewLaporan(state) {
  const t = dkTotals(state);
  const prevTotal = dkLastMonthTotal();
  const diff = t.expense - prevTotal;
  const diffPct = (100 * diff / prevTotal).toFixed(1).replace('.', ',');
  const rows = DK_CATEGORIES.map((c) => ({
    label: c.name, now: t.byCategory[c.id] || 0, prev: DK_LAST_MONTH.byCategory[c.id] || 0,
  }));
  const tableRows = rows.map((r) => {
    const d = r.now - r.prev;
    return '<tr><td>' + r.label + '</td><td class="num">' + dkRupiah(r.prev) + '</td><td class="num">' + dkRupiah(r.now) + '</td>'
      + '<td class="num ' + (d > 0 ? 'expense' : 'income') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + ' ' + dkRupiah(Math.abs(d)) + '</td></tr>';
  }).join('');

  return ''
    + '<section class="page-head"><h1>Laporan</h1>'
    + '<p>November 2026 dibanding ' + DK_LAST_MONTH.label + ' · pemasukan kedua bulan sama, ' + dkRupiah(DK_LAST_MONTH.income) + '</p></section>'
    + '<section class="cards">'
    + '<article class="card stat"><span class="stat-label">Pengeluaran November</span><strong class="stat-value">' + dkRupiah(t.expense) + '</strong><span class="stat-note">Oktober: ' + dkRupiah(prevTotal) + '</span></article>'
    + '<article class="card stat"><span class="stat-label">Selisih vs Oktober</span><strong class="stat-value ' + (diff <= 0 ? 'income' : 'expense') + '">' + (diff <= 0 ? 'Hemat ' : 'Naik ') + dkRupiah(Math.abs(diff)) + '</strong><span class="stat-note">' + diffPct.replace('-', '') + '% ' + (diff <= 0 ? 'lebih hemat' : 'lebih boros') + ' dari Oktober</span></article>'
    + '<article class="card stat"><span class="stat-label">Sisa November</span><strong class="stat-value">' + dkRupiah(t.balance) + '</strong><span class="stat-note">Oktober: ' + dkRupiah(DK_LAST_MONTH.income - prevTotal) + '</span></article>'
    + '<article class="card stat"><span class="stat-label">Kategori paling hemat</span><strong class="stat-value">' + rows.slice().sort((a, b) => (a.now - a.prev) - (b.now - b.prev))[0].label + '</strong><span class="stat-note">Turun paling besar dibanding Oktober</span></article>'
    + '</section>'
    + '<section class="card"><h2>Perbandingan per kategori</h2>' + dkCompareChart(rows) + '</section>'
    + '<section class="card"><h2>Rincian per kategori</h2>'
    + '<div class="table-wrap"><table class="table"><thead><tr><th>Kategori</th><th class="num">Oktober</th><th class="num">November</th><th class="num">Selisih</th></tr></thead><tbody>'
    + tableRows
    + '<tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>' + dkRupiah(prevTotal) + '</strong></td><td class="num"><strong>' + dkRupiah(t.expense) + '</strong></td><td class="num ' + (diff > 0 ? 'expense' : 'income') + '"><strong>' + (diff > 0 ? '+' : diff < 0 ? '−' : '') + ' ' + dkRupiah(Math.abs(diff)) + '</strong></td></tr>'
    + '</tbody></table></div>'
    + '<p><button class="btn primary" data-action="ekspor-csv">Unduh ringkasan (CSV)</button> '
    + '<span class="hint">Berkas berisi semua transaksi November 2026 dan ringkasan per kategori.</span></p></section>';
}
