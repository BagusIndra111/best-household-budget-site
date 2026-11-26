// DanaKeluarga — router hash + semua aksi tombol dan formulir.

const DKRoutes = {
  '/': { title: 'Dasbor', render: viewDashboard },
  '/transaksi': { title: 'Transaksi', render: viewTransaksi },
  '/anggaran': { title: 'Anggaran', render: viewAnggaran },
  '/tagihan': { title: 'Tagihan', render: viewTagihan },
  '/tabungan': { title: 'Tabungan', render: viewTabungan },
  '/laporan': { title: 'Laporan', render: viewLaporan },
};

const DKApp = {
  state: DKStore.load(),

  route() {
    const hash = location.hash || '#/';
    const [path, queryString] = hash.slice(1).split('?');
    const route = DKRoutes[path] || DKRoutes['/'];
    const query = new URLSearchParams(queryString || '');
    return { path, route, query };
  },

  render() {
    const { path, route, query } = this.route();
    const root = document.getElementById('app');
    root.innerHTML = route.render(this.state, query);
    document.title = 'DanaKeluarga — ' + route.title;
    document.querySelectorAll('.nav-link').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + path);
      if (a.getAttribute('href') === '#' + path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const toast = document.getElementById('toast');
    if (toast) toast.textContent = '';
    window.scrollTo(0, 0);
  },

  toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { el.textContent = ''; }, 4000);
  },

  rerender() { DKStore.save(); this.render(); },

  // --- Transaksi ---
  addTransaction(form) {
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')));
    const desc = String(data.get('desc') || '').trim();
    const date = String(data.get('date') || DK_TODAY);
    if (!desc || !amount || amount <= 0) { this.toast('Isi keterangan dan jumlah yang benar.'); return; }
    const ids = this.state.transactions.map((t) => Number(t.id.slice(1)) || 0);
    const id = 't' + (Math.max(0, ...ids) + 1);
    this.state.transactions.push({
      id, date, desc, category: String(data.get('category') || 'lainnya'),
      amount, type: String(data.get('type') || 'expense'),
    });
    this.rerender();
    this.toast('Transaksi "' + desc + '" ditambahkan (' + dkRupiah(amount) + ').');
  },

  editTransaction(id) {
    const t = this.state.transactions.find((x) => x.id === id);
    if (!t) return;
    const desc = window.prompt('Keterangan:', t.desc);
    if (desc === null) return;
    const amountRaw = window.prompt('Jumlah (Rp):', String(t.amount));
    if (amountRaw === null) return;
    const amount = Math.round(Number(amountRaw));
    if (!desc.trim() || !amount || amount <= 0) { this.toast('Perubahan dibatalkan: isian tidak valid.'); return; }
    t.desc = desc.trim();
    t.amount = amount;
    this.rerender();
    this.toast('Transaksi diubah menjadi ' + dkRupiah(amount) + '.');
  },

  deleteTransaction(id) {
    const t = this.state.transactions.find((x) => x.id === id);
    if (!t) return;
    if (!window.confirm('Hapus transaksi "' + t.desc + '" (' + dkRupiah(t.amount) + ')?')) return;
    this.state.transactions = this.state.transactions.filter((x) => x.id !== id);
    this.rerender();
    this.toast('Transaksi dihapus.');
  },

  applyFilter(form) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    if (data.get('cari')) params.set('cari', data.get('cari'));
    if (data.get('kategori')) params.set('kategori', data.get('kategori'));
    if (data.get('jenis')) params.set('jenis', data.get('jenis'));
    location.hash = '#/transaksi' + (params.toString() ? '?' + params.toString() : '');
  },

  // --- Anggaran ---
  saveBudget(form) {
    const category = form.getAttribute('data-category');
    const data = new FormData(form);
    const value = Math.round(Number(data.get('budget')));
    if (value === null || Number.isNaN(value) || value < 0) { this.toast('Anggaran harus angka 0 atau lebih.'); return; }
    this.state.budgets[category] = value;
    this.rerender();
    this.toast('Anggaran ' + dkCategoryOf(category).name + ' diubah menjadi ' + dkRupiah(value) + '.');
  },

  // --- Tagihan ---
  toggleBill(id) {
    const b = this.state.bills.find((x) => x.id === id);
    if (!b) return;
    b.paid = !b.paid;
    if (b.paid) {
      const ids = this.state.transactions.map((t) => Number(t.id.slice(1)) || 0);
      this.state.transactions.push({
        id: 't' + (Math.max(0, ...ids) + 1), date: b.due, desc: b.name + ' — Desember',
        category: 'tagihan', amount: b.amount, type: 'expense',
      });
      this.rerender();
      this.toast(b.name + ' ditandai lunas dan dicatat sebagai pengeluaran Desember.');
    } else {
      this.state.transactions = this.state.transactions.filter(
        (x) => !(x.desc === b.name + ' — Desember' && x.date === b.due));
      this.rerender();
      this.toast(b.name + ' dikembalikan menjadi belum dibayar.');
    }
  },

  // --- Tabungan ---
  addToGoal(form) {
    const goalId = form.getAttribute('data-goal');
    const g = this.state.goals.find((x) => x.id === goalId);
    if (!g) return;
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')));
    if (!amount || amount <= 0) { this.toast('Isi jumlah tabungan yang benar.'); return; }
    g.saved += amount;
    this.rerender();
    this.toast(dkRupiah(amount) + ' ditambahkan ke ' + g.name + ' (terkumpul ' + dkRupiah(g.saved) + ').');
  },

  // --- Laporan ---
  exportCsv() {
    const t = dkTotals(this.state);
    const lines = ['Keterangan,Tanggal,Kategori,Jenis,Jumlah (Rp)'];
    const sorted = [...this.state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
    for (const x of sorted) {
      lines.push('"' + x.desc.replace(/"/g, '""') + '",' + x.date + ','
        + (x.type === 'income' ? 'Pemasukan' : dkCategoryOf(x.category).name) + ','
        + (x.type === 'income' ? 'Pemasukan' : 'Pengeluaran') + ',' + x.amount);
    }
    lines.push('');
    lines.push('Ringkasan November 2026');
    lines.push('Pemasukan,' + t.income);
    lines.push('Pengeluaran,' + t.expense);
    lines.push('Sisa,' + t.balance);
    for (const c of DK_CATEGORIES) {
      lines.push(c.name + ',' + (t.byCategory[c.id] || 0));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'danakeluarga-november-2026.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    this.toast('Ringkasan CSV diunduh.');
  },

  resetData() {
    if (!window.confirm('Kembalikan semua data ke data awal November 2026? Perubahan Anda akan hilang.')) return;
    this.state = DKStore.reset();
    this.rerender();
    this.toast('Data dikembalikan ke data awal November 2026.');
  },
};

window.DKApp = DKApp;

document.addEventListener('DOMContentLoaded', () => {
  DKApp.render();

  window.addEventListener('hashchange', () => DKApp.render());

  document.getElementById('app').addEventListener('submit', (e) => {
    const form = e.target;
    e.preventDefault();
    if (form.id === 'form-tambah') DKApp.addTransaction(form);
    else if (form.id === 'form-filter') DKApp.applyFilter(form);
    else if (form.classList.contains('budget-form')) DKApp.saveBudget(form);
    else if (form.classList.contains('goal-form')) DKApp.addToGoal(form);
  });

  document.getElementById('app').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    if (action === 'hapus-transaksi') DKApp.deleteTransaction(id);
    else if (action === 'edit-transaksi') DKApp.editTransaction(id);
    else if (action === 'toggle-tagihan') DKApp.toggleBill(id);
    else if (action === 'ekspor-csv') DKApp.exportCsv();
    else if (action === 'reset-data') DKApp.resetData();
    else if (action === 'reset-filter') { location.hash = '#/transaksi'; }
  });
});
