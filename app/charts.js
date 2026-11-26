// DanaKeluarga — grafik SVG tanpa pustaka luar (donat + batang).

function dkDonut(segments, size) {
  // segments: [{label, value, color}] — hanya yang bernilai > 0.
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = 80, cx = 100, cy = 100, circ = 2 * Math.PI * r;
  if (total <= 0) {
    return '<svg viewBox="0 0 200 200" class="donut" role="img" aria-label="Belum ada pengeluaran">'
      + '<circle cx="100" cy="100" r="80" fill="none" stroke="#e2e8f0" stroke-width="34"/></svg>';
  }
  let offset = 0;
  let arcs = '';
  for (const s of segments) {
    const frac = s.value / total;
    const len = Math.max(frac * circ - 2, 0.5);
    arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color
      + '" stroke-width="34" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1)
      + '" stroke-dashoffset="' + (-offset).toFixed(1) + '"><title>' + s.label + ': ' + dkRupiah(s.value) + '</title></circle>';
    offset += frac * circ;
  }
  return '<svg viewBox="0 0 200 200" class="donut" role="img" aria-label="Donat pengeluaran per kategori">'
    + arcs
    + '<text x="100" y="96" text-anchor="middle" class="donut-total">' + dkRupiah(total) + '</text>'
    + '<text x="100" y="118" text-anchor="middle" class="donut-label">Total belanja</text></svg>';
}

function dkDonutLegend(segments) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  return '<ul class="legend">' + segments.map((s) =>
    '<li><span class="swatch" style="background:' + s.color + '"></span>'
    + '<span class="legend-name">' + s.label + '</span>'
    + '<span class="legend-val">' + dkRupiah(s.value) + ' · ' + (100 * s.value / total).toFixed(1).replace('.', ',') + '%</span></li>'
  ).join('') + '</ul>';
}

// Batang horizontal: nilai vs anggaran per kategori.
function dkBudgetBars(rows) {
  // rows: [{label, spent, budget, color, over}]
  return '<div class="bars">' + rows.map((r) => {
    const pct = r.budget > 0 ? Math.min(100, (r.spent / r.budget) * 100) : 0;
    const over = r.spent > r.budget;
    return '<div class="bar-row">'
      + '<div class="bar-head"><span>' + r.label + '</span><span>'
      + dkRupiah(r.spent) + ' / ' + dkRupiah(r.budget)
      + (over ? ' <strong class="over-text">· lewat ' + dkRupiah(r.spent - r.budget) + '</strong>' : '')
      + '</span></div>'
      + '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct.toFixed(1) + '%;background:' + r.color + '"></div></div>'
      + '</div>';
  }).join('') + '</div>';
}

// Batang vertikal berkelompok: bulan ini vs bulan lalu per kategori.
function dkCompareChart(rows) {
  // rows: [{label, now, prev}]
  const max = Math.max(1, ...rows.flatMap((r) => [r.now, r.prev]));
  const h = 180, bw = 26, gap = 14;
  const width = rows.length * (bw * 2 + gap) + gap;
  let bars = '';
  rows.forEach((r, i) => {
    const x = gap + i * (bw * 2 + gap);
    const hNow = Math.max(2, Math.round((r.now / max) * h));
    const hPrev = Math.max(2, Math.round((r.prev / max) * h));
    bars += '<rect x="' + x + '" y="' + (h - hNow) + '" width="' + bw + '" height="' + hNow + '" rx="3" fill="#0f766e"><title>' + r.label + ' Nov: ' + dkRupiah(r.now) + '</title></rect>'
      + '<rect x="' + (x + bw + 2) + '" y="' + (h - hPrev) + '" width="' + bw + '" height="' + hPrev + '" rx="3" fill="#cbd5e1"><title>' + r.label + ' Okt: ' + dkRupiah(r.prev) + '</title></rect>'
      + '<text x="' + (x + bw) + '" y="' + (h + 16) + '" text-anchor="middle" class="chart-label">' + r.label + '</text>';
  });
  return '<svg viewBox="0 0 ' + width + ' ' + (h + 22) + '" class="compare-chart" role="img" aria-label="Perbandingan pengeluaran November vs Oktober">'
    + bars + '</svg>'
    + '<p class="chart-key"><span class="key-dot" style="background:#0f766e"></span> November 2026 &nbsp; <span class="key-dot" style="background:#cbd5e1"></span> Oktober 2026</p>';
}
