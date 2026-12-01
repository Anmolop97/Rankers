// EXPERIMENT 06: TABLE I INTERACTIVE EDITOR, LIVE SOLVER & LAB COPY EXPORT

function onExp6NChange(val) {
  const num = parseFloat(val);
  if (!isNaN(num) && num > 0) {
    EXP6_STATE.nRaw = num;
    getEffectiveN();
    saveExp6State();
    renderExp6Table();
    executeExp6Calculation();
    exp6AutoFit();
  }
}

function onExp6NUnitChange(unit) {
  EXP6_STATE.nUnit = unit === 'lpi' ? 'lpi' : 'lpmm';
  getEffectiveN();
  saveExp6State();
  renderExp6Table();
  executeExp6Calculation();
  exp6AutoFit();
}

function onExp6DChange(setIdx, val) {
  const num = parseFloat(val);
  if (!isNaN(num) && num > 0) {
    EXP6_STATE.sets[setIdx].D = num;
    saveExp6State();
    renderExp6Table();
    executeExp6Calculation();
    exp6AutoFit();
  }
}

function onExp6ReadingChange(setIdx, rowIdx, field, val) {
  if (val === '') {
    EXP6_STATE.sets[setIdx].rows[rowIdx][field] = '';
  } else {
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      EXP6_STATE.sets[setIdx].rows[rowIdx][field] = num;
    }
  }
  saveExp6State();
  updateExp6RowCalculatedCells(setIdx, rowIdx);
  executeExp6Calculation();
  exp6AutoFit();
}

function updateExp6RowCalculatedCells(setIdx, rowIdx) {
  const metrics = computeExp6Metrics();
  const row = metrics.sets[setIdx].rows[rowIdx];
  const dEl = document.getElementById(`exp6-d-${setIdx}-${rowIdx}`);
  const sinEl = document.getElementById(`exp6-sin-${setIdx}-${rowIdx}`);
  const lamEl = document.getElementById(`exp6-lam-${setIdx}-${rowIdx}`);
  if (dEl) dEl.innerText = row.isActive ? Number(row.d.toFixed(2)).toString() : '—';
  if (sinEl) sinEl.innerText = row.isActive ? row.sinTheta.toFixed(4) : '—';
  if (lamEl) lamEl.innerText = row.isActive ? Math.round(row.lambdaA).toString() : '—';
}

function renderExp6Table() {
  const tbody = document.getElementById('exp6-table-body');
  if (!tbody) return;
  const nInput = document.getElementById('exp6-n-input');
  const nUnitSel = document.getElementById('exp6-n-unit');
  const nEffBadge = document.getElementById('exp6-n-eff');
  if (nInput) nInput.value = EXP6_STATE.nRaw;
  if (nUnitSel) nUnitSel.value = EXP6_STATE.nUnit || 'lpmm';

  const metrics = computeExp6Metrics();
  if (nEffBadge) nEffBadge.innerText = `N = ${metrics.N.toFixed(2).replace(/\.00$/, '')} lines/mm`;

  let html = '';

  metrics.sets.forEach((set, sIdx) => {
    set.rows.forEach((row, rIdx) => {
      html += `<tr class="hover:bg-[#F5F4EF]/80 transition border-b border-[#D6D3C9]">`;
      if (rIdx === 0) {
        html += `<td rowspan="4" class="py-2 px-2 font-bold text-[#18181B] border-r border-[#D6D3C9] align-middle bg-[#FAF9F5]">${set.sl}</td>`;
        html += `<td rowspan="4" class="py-2 px-2 border-r border-[#D6D3C9] align-middle bg-[#FAF9F5]">
          <div class="text-[10px] text-[#57534E] mb-1">D (mm)</div>
          <input type="number" step="1" min="10" value="${set.D}"
            onchange="onExp6DChange(${sIdx}, this.value)"
            class="w-16 sm:w-20 px-1.5 py-1 text-center rounded-md bg-white border border-[#D6D3C9] text-[#1D4ED8] font-bold mono text-xs focus:outline-none focus:border-[#1D4ED8]">
        </td>`;
      }
      html += `
        <td class="py-2 px-2 font-semibold text-[#18181B]">${row.n}</td>
        <td class="py-1.5 px-1.5">
          <input type="number" step="0.5" min="0" value="${EXP6_STATE.sets[sIdx].rows[rIdx].d1}"
            oninput="onExp6ReadingChange(${sIdx}, ${rIdx}, 'd1', this.value)"
            class="w-14 sm:w-16 px-1.5 py-1 text-center rounded-md bg-white border border-[#D6D3C9] text-[#18181B] mono text-xs focus:outline-none focus:border-[#1D4ED8]">
        </td>
        <td class="py-1.5 px-1.5">
          <input type="number" step="0.5" min="0" value="${EXP6_STATE.sets[sIdx].rows[rIdx].d2}"
            oninput="onExp6ReadingChange(${sIdx}, ${rIdx}, 'd2', this.value)"
            class="w-14 sm:w-16 px-1.5 py-1 text-center rounded-md bg-white border border-[#D6D3C9] text-[#18181B] mono text-xs focus:outline-none focus:border-[#1D4ED8]">
        </td>
        <td id="exp6-d-${sIdx}-${rIdx}" class="py-2 px-2 mono text-[#57534E] font-medium">${row.isActive ? Number(row.d.toFixed(2)) : '—'}</td>
        <td id="exp6-sin-${sIdx}-${rIdx}" class="py-2 px-2 mono text-[#18181B] font-medium">${row.isActive ? row.sinTheta.toFixed(4) : '—'}</td>
        <td id="exp6-lam-${sIdx}-${rIdx}" class="py-2 px-2 mono text-[#1D4ED8] font-bold">${row.isActive ? Math.round(row.lambdaA) : '—'}</td>
      </tr>`;
    });
  });

  tbody.innerHTML = html;
}

function executeExp6Calculation() {
  const m = computeExp6Metrics();
  const avgA = Math.round(m.avgLambdaA);
  const avgNm = m.avgLambdaNm.toFixed(2);
  const slopeLamA = Math.round(m.slopeLambdaA);
  const err = m.percentageError.toFixed(2);

  const elAvg = document.getElementById('exp6-res-lambda');
  const elAvgNm = document.getElementById('exp6-res-lambda-nm');
  const elSlopeLam = document.getElementById('exp6-res-slope-lambda');
  const elSlopeVal = document.getElementById('exp6-res-slope-val');
  const elErr = document.getElementById('exp6-res-error');
  const badge = document.getElementById('exp6-quality-badge');

  if (elAvg) elAvg.innerHTML = `${avgA} &Aring;`;
  if (elAvgNm) elAvgNm.innerText = `${avgNm} nm`;
  if (elSlopeLam) elSlopeLam.innerHTML = `${slopeLamA} &Aring;`;
  if (elSlopeVal) elSlopeVal.innerText = `Slope (N·λ) = ${m.overallSlope.toFixed(4)}`;
  if (elErr) elErr.innerText = `${err}%`;

  if (badge) {
    if (m.validCount === 0) {
      badge.innerText = 'Enter Readings';
      badge.className = 'text-xs px-2.5 py-1 rounded-md bg-[#ECEAE2] text-[#57534E] font-semibold border border-[#D6D3C9]';
    } else if (m.percentageError < 5) {
      badge.innerText = 'Optimal (< 5%)';
      badge.className = 'text-xs px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#1D4ED8] font-semibold border border-[#BFDBFE]';
    } else if (m.percentageError < 15) {
      badge.innerText = 'Lab Standard';
      badge.className = 'text-xs px-2.5 py-1 rounded-md bg-[#ECEAE2] text-[#18181B] font-semibold border border-[#D6D3C9]';
    } else {
      badge.innerText = 'Check Readings';
      badge.className = 'text-xs px-2.5 py-1 rounded-md bg-[#FEF3C7] text-[#92400E] font-semibold border border-[#FDE68A]';
    }
  }

  renderExp6FullCalculations(m);
  renderExp6LaserStrip(m);
}

var exp6StripSetIdx = 0;
function setExp6StripSet(idx) {
  exp6StripSetIdx = idx;
  [0, 1, 2].forEach(i => {
    const b = document.getElementById(`exp6-strip-btn-${i}`);
    if (!b) return;
    b.className = i === idx
      ? 'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#1D4ED8] text-white transition'
      : 'px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#ECEAE2] hover:bg-[#E2DFD5] text-[#18181B] border border-[#D6D3C9] transition';
  });
  renderExp6LaserStrip(computeExp6Metrics());
}

function renderExp6LaserStrip(m) {
  const strip = document.getElementById('exp6-laser-strip');
  if (!strip) return;
  const set = m.sets[exp6StripSetIdx] || m.sets[0];
  const maxD = Math.max(120, ...set.rows.map(r => Math.max(r.d1, r.d2)));

  let dotsHtml = `
    <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
      <div class="w-4 h-4 rounded-full bg-emerald-300 laser-spot-center"></div>
      <span class="text-[9px] font-mono text-emerald-300 font-bold mt-1.5">n=0</span>
    </div>
  `;

  set.rows.filter(r => r.isActive).forEach(r => {
    const leftPct = Math.min(46, (r.d1 / maxD) * 44);
    const rightPct = Math.min(46, (r.d2 / maxD) * 44);
    const size = Math.max(6, 12 - r.n * 1.5);
    dotsHtml += `
      <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" style="left: ${50 - leftPct}%;">
        <div class="rounded-full bg-emerald-400 laser-spot" style="width:${size}px;height:${size}px;"></div>
        <span class="text-[9px] font-mono text-slate-400 mt-1.5">-${r.n}</span>
      </div>
      <div class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" style="left: ${50 + rightPct}%;">
        <div class="rounded-full bg-emerald-400 laser-spot" style="width:${size}px;height:${size}px;"></div>
        <span class="text-[9px] font-mono text-slate-400 mt-1.5">+${r.n}</span>
      </div>
    `;
  });

  strip.innerHTML = dotsHtml;
}

function renderExp6FullCalculations(m) {
  const container = document.getElementById('exp6-full-calculations');
  if (!container) return;

  const avgA = Math.round(m.avgLambdaA);
  const exactNm = EXP6_STATE.exactLambdaNm;
  const exactA = EXP6_STATE.exactLambdaA;
  const diffA = Math.abs(avgA - exactA);
  const err3 = ((diffA / exactA) * 100).toFixed(3);
  const nStr = m.N.toFixed(2).replace(/\.00$/, '');

  const allLambdas = [];
  let detailsSetsHtml = '';

  m.sets.forEach(set => {
    const activeRows = set.rows.filter(r => r.isActive);
    if (activeRows.length === 0) return;

    let rowsHtml = '';
    activeRows.forEach(r => {
      const hyp = Math.hypot(r.d, set.D);
      const lamRound = Math.round(r.lambdaA);
      allLambdas.push(lamRound);
      rowsHtml += `
        <div class="p-3 rounded-lg bg-[#F5F4EF] border border-[#D6D3C9] space-y-1 font-mono text-xs text-[#18181B]">
          <div class="font-sans font-semibold text-[#1D4ED8]">Order n = ${r.n} (d₁=${r.d1}, d₂=${r.d2} mm)</div>
          <div>d = (${r.d1} + ${r.d2}) / 2 = ${Number(r.d.toFixed(2))} mm</div>
          <div>sin θ = ${Number(r.d.toFixed(2))} / ${hyp.toFixed(2)} = ${r.sinTheta.toFixed(4)}</div>
          <div>λ = ${r.sinTheta.toFixed(4)} / (${r.n} × ${nStr}) × 10⁷ = <span class="text-[#1D4ED8] font-bold">${lamRound} Å</span></div>
        </div>
      `;
    });

    detailsSetsHtml += `
      <div class="space-y-2">
        <div class="text-xs font-bold text-[#18181B]">SL ${set.sl}: D = ${set.D} mm</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${rowsHtml}</div>
      </div>
    `;
  });

  const sumStr = allLambdas.join(' + ');
  const sumVal = allLambdas.reduce((a, b) => a + b, 0);

  container.innerHTML = `
    <div class="divide-y divide-[#D6D3C9] border border-[#D6D3C9] rounded-xl bg-white overflow-hidden">
      <!-- 1. Average Wavelength -->
      <div class="p-4 sm:p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-sm font-bold text-[#18181B]">1. Average Wavelength (&lambda;)</span>
          <span class="text-xs font-mono text-[#57534E]">${allLambdas.length} readings</span>
        </div>
        <div class="p-3 rounded-lg bg-[#F5F4EF] border border-[#D6D3C9] font-mono text-xs sm:text-sm text-[#18181B] space-y-1">
          <div class="text-[11px] text-[#57534E] break-all">= (${sumStr || '0'}) / ${allLambdas.length || 1} = ${sumVal} / ${allLambdas.length || 1}</div>
          <div class="text-[#1D4ED8] font-bold text-base">Average wavelength = ${avgA} &Aring;</div>
        </div>
      </div>

      <!-- 2. Percentage Error -->
      <div class="p-4 sm:p-5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-sm font-bold text-[#18181B]">2. Percentage Error</span>
          <span class="text-xs font-mono text-[#57534E]">Exact &lambda; = ${exactNm} nm (${exactA} &Aring;)</span>
        </div>
        <div class="p-3 rounded-lg bg-[#F5F4EF] border border-[#D6D3C9] font-mono text-xs text-[#18181B] space-y-1">
          <div>Percentage error = [ |Measured &lambda; - Exact &lambda;| / Exact &lambda; ] &times; 100%</div>
          <div>= [ |${avgA} - ${exactA}| / ${exactA} ] &times; 100% = (${diffA} / ${exactA}) &times; 100</div>
          <div class="text-[#1D4ED8] font-bold text-base pt-0.5">= ${err3}%</div>
        </div>
      </div>

      <!-- 3. Result -->
      <div class="p-4 sm:p-5 bg-[#EFF6FF] space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Result</div>
        <div class="font-mono text-xs sm:text-sm text-[#18181B] space-y-1">
          <div>Wavelength of the given Laser light = <span class="font-bold text-[#1D4ED8]">${avgA} &Aring;</span></div>
          <div>Percentage Error = <span class="font-bold text-[#1D4ED8]">${err3}%</span></div>
        </div>
      </div>
    </div>

    <!-- Optional Collapsible Step-by-Step Row Breakdown -->
    <details class="rounded-xl bg-white border border-[#D6D3C9] overflow-hidden">
      <summary class="px-4 py-3 cursor-pointer text-xs font-semibold text-[#18181B] hover:bg-[#F5F4EF] transition flex items-center justify-between">
        <span>Show Step-by-Step Row Calculations (Optional Verification)</span>
        <span class="text-[11px] font-normal text-[#57534E]">Expand</span>
      </summary>
      <div class="p-4 border-t border-[#D6D3C9] space-y-4">
        ${detailsSetsHtml}
      </div>
    </details>
  `;
}

function copyExp6ToClipboard() {
  const m = computeExp6Metrics();
  const avgA = Math.round(m.avgLambdaA);
  const exactNm = EXP6_STATE.exactLambdaNm;
  const exactA = EXP6_STATE.exactLambdaA;
  const diffA = Math.abs(avgA - exactA);
  const err3 = ((diffA / exactA) * 100).toFixed(3);

  const txt = `Average wavelength = ${avgA} Å

Result: Wavelength of the given Laser light = ${avgA} Å

Percentage Error:
${exactNm} nm = ${exactA} Å
Percentage error = [ |Measured value of λ - Exact value of λ| / Exact value of λ ] × 100%
= [ |${avgA} - ${exactA}| / ${exactA} ] × 100%
= (${diffA} / ${exactA}) × 100
= ${err3}%

Exact value of λ = ${exactNm} nm`;

  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => {
      const btnText = document.getElementById('exp6-copy-btn-text');
      if (btnText) {
        btnText.innerText = 'Copied Formal Lab Notebook Calculations!';
        setTimeout(() => { btnText.innerText = 'Copy Formal Lab Notebook Calculations'; }, 2500);
      }
    });
  }
  return txt;
}
