// EXPERIMENT 06: INTERACTIVE MILLIMETER GRAPH RENDERER (sin θ vs Order n)

var exp6ActiveSet = 'all'; // 'all', 1, 2, 3
var exp6DraggingPan = false;
var exp6PanStart = { x: 0, y: 0 };
var exp6PinchDist = null;
var exp6EventsBound = false;

var exp6ViewBounds = {
  xMin: -0.4,
  xMax: 4.6,
  yMin: -0.02,
  yMax: 0.26,
  padL: 68,
  padB: 48,
  padT: 38,
  padR: 35
};

function getExp6PlotDims() {
  const c = document.getElementById('exp6Canvas');
  if (!c) return { width: 800, height: 600, plotW: 700, plotH: 500, ...exp6ViewBounds };
  const rect = c.getBoundingClientRect();
  const isMobile = rect.width > 0 && rect.width < 560;
  const padL = isMobile ? 48 : exp6ViewBounds.padL;
  const padR = isMobile ? 16 : exp6ViewBounds.padR;
  const padT = isMobile ? 32 : exp6ViewBounds.padT;
  const padB = isMobile ? 40 : exp6ViewBounds.padB;
  const plotW = Math.max(100, rect.width - padL - padR);
  const plotH = Math.max(100, rect.height - padT - padB);
  return { width: rect.width, height: rect.height, plotW, plotH, ...exp6ViewBounds, padL, padR, padT, padB, isMobile };
}

function exp6ToScreenX(val) {
  const p = getExp6PlotDims();
  return p.padL + ((val - p.xMin) / (p.xMax - p.xMin)) * p.plotW;
}

function exp6ToScreenY(val) {
  const p = getExp6PlotDims();
  return p.padT + p.plotH - ((val - p.yMin) / (p.yMax - p.yMin)) * p.plotH;
}

function exp6FromScreenX(px) {
  const p = getExp6PlotDims();
  return p.xMin + ((px - p.padL) / p.plotW) * (p.xMax - p.xMin);
}

function exp6FromScreenY(py) {
  const p = getExp6PlotDims();
  return p.yMin + ((p.padT + p.plotH - py) / p.plotH) * (p.yMax - p.yMin);
}

function exp6ZoomAt(px, py, factor) {
  const p = getExp6PlotDims();
  const gx = exp6FromScreenX(px);
  const gy = exp6FromScreenY(py);
  const ratioX = (px - p.padL) / p.plotW;
  const ratioY = (p.padT + p.plotH - py) / p.plotH;

  const curSpanX = exp6ViewBounds.xMax - exp6ViewBounds.xMin;
  const curSpanY = exp6ViewBounds.yMax - exp6ViewBounds.yMin;

  let newSpanX = curSpanX * factor;
  let newSpanY = curSpanY * factor;

  if (newSpanX < 0.8) { newSpanX = 0.8; newSpanY = 0.8 * (curSpanY / curSpanX); }
  if (newSpanX > 15) { newSpanX = 15; newSpanY = 15 * (curSpanY / curSpanX); }

  exp6ViewBounds.xMin = gx - ratioX * newSpanX;
  exp6ViewBounds.xMax = exp6ViewBounds.xMin + newSpanX;
  exp6ViewBounds.yMin = gy - ratioY * newSpanY;
  exp6ViewBounds.yMax = exp6ViewBounds.yMin + newSpanY;

  const zoomPct = Math.round((5.0 / newSpanX) * 100);
  const zEl = document.getElementById('exp6-zoom-level-text');
  if (zEl) zEl.innerText = `${zoomPct}%`;

  renderExp6Canvas();
}

function exp6ZoomIn() {
  const p = getExp6PlotDims();
  exp6ZoomAt(p.padL + p.plotW / 2, p.padT + p.plotH / 2, 0.80);
}

function exp6ZoomOut() {
  const p = getExp6PlotDims();
  exp6ZoomAt(p.padL + p.plotW / 2, p.padT + p.plotH / 2, 1.25);
}

function exp6AutoFit() {
  const m = computeExp6Metrics();
  const maxN = Math.max(2, m.maxOrder || 4);
  const maxY = Math.max(0.15, (m.maxSinTheta || 0.22) * 1.22);
  exp6ViewBounds.xMin = -0.4;
  exp6ViewBounds.xMax = maxN + 0.6;
  exp6ViewBounds.yMin = -maxY * 0.08;
  exp6ViewBounds.yMax = maxY;
  const zEl = document.getElementById('exp6-zoom-level-text');
  if (zEl) zEl.innerText = '100%';
  renderExp6Canvas();
}

function exp6ResetZoom() {
  exp6AutoFit();
}

function selectExp6Set(setVal) {
  exp6ActiveSet = setVal;
  ['all', 1, 2, 3].forEach(k => {
    const btn = document.getElementById(`exp6-set-btn-${k}`);
    if (!btn) return;
    if (k === setVal) {
      btn.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white border border-[#1D4ED8] shadow-sm transition";
    } else {
      btn.className = "px-3 py-1.5 rounded-lg text-xs font-medium bg-[#ECEAE2] hover:bg-[#E2DFD5] text-[#18181B] border border-[#D6D3C9] transition";
    }
  });
  renderExp6Canvas();
}

function toggleExp6Fullscreen() {
  const cont = document.getElementById('exp6-canvas-container');
  if (!cont) return;
  if (!document.fullscreenElement) {
    cont.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function renderExp6Canvas() {
  const c = document.getElementById('exp6Canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = c.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  c.width = rect.width * dpr;
  c.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const p = getExp6PlotDims();
  const isFS = (typeof document !== 'undefined' && !!document.fullscreenElement) || (w >= 1150);

  const spanX = p.xMax - p.xMin;
  const spanY = p.yMax - p.yMin;

  let majorStepX = 1.0;
  if (spanX <= 2.2) majorStepX = 0.5;
  else if (spanX <= 7.0) majorStepX = 1.0;
  else majorStepX = 2.0;

  let majorStepY = 0.05;
  if (spanY <= 0.12) majorStepY = 0.02;
  else if (spanY <= 0.35) majorStepY = 0.05;
  else if (spanY <= 0.75) majorStepY = 0.10;
  else majorStepY = 0.20;

  const midStepX = majorStepX / 2;
  const microStepX = majorStepX / 10;
  const midStepY = majorStepY / 2;
  const microStepY = majorStepY / 10;

  const startXMicro = Math.floor(p.xMin / microStepX) * microStepX;
  const startYMicro = Math.floor(p.yMin / microStepY) * microStepY;
  const startXMid = Math.floor(p.xMin / midStepX) * midStepX;
  const startYMid = Math.floor(p.yMin / midStepY) * midStepY;
  const startXMajor = Math.floor(p.xMin / majorStepX) * majorStepX;
  const startYMajor = Math.floor(p.yMin / majorStepY) * majorStepY;

  let paperBg, marginBg, frameStroke, microGridStroke, midGridStroke, majorGridStroke, axisStroke, textStroke;
  if (currentTheme === 'green') {
    paperBg = '#f7fbf4';
    marginBg = '#eef6ea';
    frameStroke = '#166534';
    microGridStroke = 'rgba(34, 139, 34, 0.16)';
    midGridStroke = 'rgba(21, 128, 61, 0.42)';
    majorGridStroke = 'rgba(20, 83, 45, 0.85)';
    axisStroke = '#0f172a';
    textStroke = '#14532d';
  } else if (currentTheme === 'blue') {
    paperBg = '#f2f8fd';
    marginBg = '#e5f1fb';
    frameStroke = '#0369a1';
    microGridStroke = 'rgba(2, 132, 199, 0.16)';
    midGridStroke = 'rgba(3, 105, 161, 0.42)';
    majorGridStroke = 'rgba(7, 89, 133, 0.85)';
    axisStroke = '#0f172a';
    textStroke = '#0369a1';
  } else {
    paperBg = '#0f172a';
    marginBg = '#090e1a';
    frameStroke = '#334155';
    microGridStroke = 'rgba(51, 65, 85, 0.35)';
    midGridStroke = 'rgba(71, 85, 105, 0.60)';
    majorGridStroke = 'rgba(148, 163, 184, 0.75)';
    axisStroke = '#cbd5e1';
    textStroke = '#94a3b8';
  }

  ctx.fillStyle = marginBg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = paperBg;
  ctx.fillRect(p.padL, p.padT, p.plotW, p.plotH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(p.padL, p.padT, p.plotW, p.plotH);
  ctx.clip();

  // Micro grid
  ctx.strokeStyle = microGridStroke;
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  for (let x = startXMicro; x <= p.xMax + 0.0001; x += microStepX) {
    const sx = exp6ToScreenX(x);
    ctx.moveTo(sx, p.padT); ctx.lineTo(sx, h - p.padB);
  }
  for (let y = startYMicro; y <= p.yMax + 0.0001; y += microStepY) {
    const sy = exp6ToScreenY(y);
    ctx.moveTo(p.padL, sy); ctx.lineTo(w - p.padR, sy);
  }
  ctx.stroke();

  // Mid grid
  ctx.strokeStyle = midGridStroke;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let x = startXMid; x <= p.xMax + 0.0001; x += midStepX) {
    const sx = exp6ToScreenX(x);
    ctx.moveTo(sx, p.padT); ctx.lineTo(sx, h - p.padB);
  }
  for (let y = startYMid; y <= p.yMax + 0.0001; y += midStepY) {
    const sy = exp6ToScreenY(y);
    ctx.moveTo(p.padL, sy); ctx.lineTo(w - p.padR, sy);
  }
  ctx.stroke();

  // Major grid
  ctx.strokeStyle = majorGridStroke;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  for (let x = startXMajor; x <= p.xMax + 0.0001; x += majorStepX) {
    const sx = exp6ToScreenX(x);
    ctx.moveTo(sx, p.padT); ctx.lineTo(sx, h - p.padB);
  }
  for (let y = startYMajor; y <= p.yMax + 0.0001; y += majorStepY) {
    const sy = exp6ToScreenY(y);
    ctx.moveTo(p.padL, sy); ctx.lineTo(w - p.padR, sy);
  }
  ctx.stroke();

  ctx.restore();

  // Double border frame
  ctx.strokeStyle = frameStroke;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(p.padL, p.padT, p.plotW, p.plotH);
  ctx.lineWidth = 0.7;
  ctx.strokeRect(p.padL + 3.5, p.padT + 3.5, p.plotW - 7, p.plotH - 7);

  // Header Stamp
  ctx.font = isFS ? 'bold 13px Inter, sans-serif' : (p.isMobile ? 'bold 10px Inter, sans-serif' : 'bold 11px Inter, sans-serif');
  ctx.fillStyle = textStroke;
  ctx.textAlign = 'left';
  const headerStamp = p.isMobile
    ? 'EXP 06 • LASER DIFFRACTION (sin θ vs n)'
    : 'PHYSICS PRACTICAL GRAPH SHEET • EXP NO. 06 (LASER DIFFRACTION: sin θ vs ORDER n)';
  ctx.fillText(headerStamp, p.padL + 4, p.padT - 11);

  // Axes
  const originX = exp6ToScreenX(0);
  const originY = exp6ToScreenY(0);
  const xAxisY = Math.max(p.padT, Math.min(h - p.padB, originY));
  const yAxisX = Math.max(p.padL, Math.min(w - p.padR, originX));

  ctx.strokeStyle = axisStroke;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(p.padL, xAxisY); ctx.lineTo(w - p.padR, xAxisY);
  ctx.moveTo(yAxisX, p.padT); ctx.lineTo(yAxisX, h - p.padB);
  ctx.stroke();

  // X Ticks
  ctx.font = isFS ? 'bold 14.5px "Fira Code", monospace' : 'bold 12.5px "Fira Code", monospace';
  ctx.fillStyle = currentTheme === 'green' ? '#14532d' : '#94a3b8';
  ctx.textAlign = 'center';
  for (let x = startXMajor; x <= p.xMax + 0.0001; x += majorStepX) {
    if (Math.abs(x) < 0.0001 && Math.abs(xAxisY - originY) < 5) continue;
    const sx = exp6ToScreenX(x);
    if (sx < p.padL || sx > w - p.padR) continue;
    ctx.beginPath(); ctx.moveTo(sx, xAxisY - 4); ctx.lineTo(sx, xAxisY + 4); ctx.stroke();
    ctx.fillText(Number(x.toFixed(2)).toString(), sx, xAxisY + (isFS ? 22 : 19));
  }

  // Y Ticks
  ctx.textAlign = 'right';
  for (let y = startYMajor; y <= p.yMax + 0.0001; y += majorStepY) {
    if (Math.abs(y) < 0.0001 && Math.abs(yAxisX - originX) < 5) continue;
    const sy = exp6ToScreenY(y);
    if (sy < p.padT || sy > h - p.padB) continue;
    ctx.beginPath(); ctx.moveTo(yAxisX - 4, sy); ctx.lineTo(yAxisX + 4, sy); ctx.stroke();
    ctx.fillText(y.toFixed(2), yAxisX - 8, sy + 4);
  }

  // Axis Labels
  ctx.font = isFS ? 'bold 16px Inter, sans-serif' : 'bold 13.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+X: Diffraction Order (n) →', w - p.padR - (isFS ? 120 : 105), xAxisY - (isFS ? 14 : 12));

  ctx.save();
  ctx.translate(yAxisX - (isFS ? 48 : 42), p.padT + (isFS ? 110 : 95));
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('+Y: sin θ →', 0, 0);
  ctx.restore();

  // Plot Sets, Best-Fit Line & Slope Triangle
  const metrics = computeExp6Metrics();
  ctx.save();
  ctx.beginPath();
  ctx.rect(p.padL, p.padT, p.plotW, p.plotH);
  ctx.clip();

  const setsToDraw = exp6ActiveSet === 'all'
    ? metrics.sets
    : metrics.sets.filter(s => s.sl === exp6ActiveSet);

  const activeSlope = exp6ActiveSet === 'all'
    ? metrics.overallSlope
    : (setsToDraw[0] ? setsToDraw[0].slope : metrics.overallSlope);

  const lineEndN = Math.max(4.4, (metrics.maxOrder || 4) + 0.4);
  ctx.strokeStyle = exp6ActiveSet === 'all' ? '#0f172a' : setsToDraw[0].color;
  if (currentTheme === 'dark' && exp6ActiveSet === 'all') ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(exp6ToScreenX(0), exp6ToScreenY(0));
  ctx.lineTo(exp6ToScreenX(lineEndN), exp6ToScreenY(activeSlope * lineEndN));
  ctx.stroke();

  // Slope Triangle between n=1 and n=maxOrder
  const triA_x = 1;
  const triB_x = Math.max(2, metrics.maxOrder || 4);
  const triA_y = activeSlope * triA_x;
  const triB_y = activeSlope * triB_x;
  if (activeSlope > 0) {
    const sAx = exp6ToScreenX(triA_x);
    const sAy = exp6ToScreenY(triA_y);
    const sBx = exp6ToScreenX(triB_x);
    const sBy = exp6ToScreenY(triB_y);

    ctx.fillStyle = currentTheme === 'green' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.22)';
    ctx.beginPath();
    ctx.moveTo(sAx, sAy); ctx.lineTo(sBx, sAy); ctx.lineTo(sBx, sBy); ctx.closePath();
    ctx.fill();

    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sAx, sAy); ctx.lineTo(sBx, sAy); ctx.lineTo(sBx, sBy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Δx and Δy tags
    ctx.font = isFS ? 'bold 13px "Fira Code", monospace' : 'bold 11.5px "Fira Code", monospace';
    ctx.fillStyle = '#047857';
    ctx.textAlign = 'center';
    ctx.fillText(`Δn = ${triB_x - triA_x}`, (sAx + sBx) / 2, sAy + 16);
    ctx.textAlign = 'left';
    ctx.fillText(`Δsinθ = ${(triB_y - triA_y).toFixed(4)}`, sBx + 8, (sAy + sBy) / 2 + 4);
  }

  setsToDraw.forEach((set, sIdx) => {
    set.rows.filter(pt => pt.isActive).forEach(pt => {
      const sx = exp6ToScreenX(pt.n);
      const sy = exp6ToScreenY(pt.sinTheta);

      ctx.strokeStyle = set.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(sx, sy, isFS ? 7 : 5.5, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = set.color;
      ctx.beginPath(); ctx.arc(sx, sy, isFS ? 3.5 : 2.8, 0, Math.PI * 2); ctx.fill();

      if (exp6ActiveSet !== 'all' || sIdx === 0) {
        const lbl = exp6ActiveSet !== 'all'
          ? `(${pt.n}, ${pt.sinTheta.toFixed(4)})`
          : `n=${pt.n}`;
        ctx.font = isFS ? 'bold 13px "Fira Code", monospace' : 'bold 11px "Fira Code", monospace';
        const lblW = ctx.measureText(lbl).width + 10;
        const lblH = isFS ? 22 : 18;
        const lx = sx + 10;
        const ly = sy - 10;

        ctx.fillStyle = currentTheme === 'green' ? 'rgba(255,255,255,0.94)' : 'rgba(15,23,42,0.94)';
        ctx.strokeStyle = set.color;
        ctx.lineWidth = 1.1;
        ctx.fillRect(lx, ly - lblH / 2, lblW, lblH);
        ctx.strokeRect(lx, ly - lblH / 2, lblW, lblH);

        ctx.fillStyle = set.color;
        ctx.textAlign = 'left';
        ctx.fillText(lbl, lx + 5, ly + 4);
      }
    });
  });

  ctx.restore();

  // Paper Graph Guide & Scale Box (Top-Right, responsive for mobile)
  ctx.fillStyle = currentTheme === 'green' ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.96)';
  ctx.strokeStyle = currentTheme === 'green' ? '#14532d' : '#334155';
  ctx.lineWidth = 1.6;
  const boxW = p.isMobile ? 166 : (isFS ? 285 : 250);
  const boxH = p.isMobile ? 76 : (isFS ? 116 : 102);
  const boxX = w - p.padR - boxW - 6, boxY = p.padT + 6;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const slopeLambda = ((activeSlope / metrics.N) * 1e7).toFixed(0);
  if (p.isMobile) {
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.fillStyle = currentTheme === 'green' ? '#14532d' : '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText('PAPER SCALE:', boxX + 8, boxY + 14);
    ctx.font = 'bold 9.5px "Fira Code", monospace';
    ctx.fillStyle = currentTheme === 'green' ? '#166534' : '#94a3b8';
    ctx.fillText(`X:1cm=${majorStepX.toFixed(1)} | Y:${majorStepY.toFixed(2)}`, boxX + 8, boxY + 30);
    ctx.fillStyle = '#047857';
    ctx.fillText(`Slope=${activeSlope.toFixed(4)}`, boxX + 8, boxY + 48);
    ctx.fillText(`λ=${slopeLambda} Å`, boxX + 8, boxY + 64);
  } else {
    ctx.font = isFS ? 'bold 14px Inter, sans-serif' : 'bold 12.5px Inter, sans-serif';
    ctx.fillStyle = currentTheme === 'green' ? '#14532d' : '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText('PAPER GRAPH SCALE (EXP 06):', boxX + 12, boxY + (isFS ? 20 : 18));

    ctx.font = isFS ? 'bold 13px "Fira Code", monospace' : 'bold 11.5px "Fira Code", monospace';
    ctx.fillStyle = currentTheme === 'green' ? '#166534' : '#94a3b8';
    ctx.fillText(`X-axis: 1 cm = ${majorStepX.toFixed(1)} order`, boxX + 12, boxY + (isFS ? 40 : 36));
    ctx.fillText(`Y-axis: 1 cm = ${majorStepY.toFixed(2)} sinθ`, boxX + 12, boxY + (isFS ? 58 : 52));

    ctx.fillStyle = '#047857';
    ctx.fillText(`Slope (Nλ) = ${activeSlope.toFixed(4)}`, boxX + 12, boxY + (isFS ? 82 : 74));
    ctx.fillText(`λ (Graph)  = ${slopeLambda} Å`, boxX + 12, boxY + (isFS ? 102 : 92));
  }

  // Compact Set Color Legend (Bottom-Left inside plot when All 3 Sets active)
  if (exp6ActiveSet === 'all' && !p.isMobile) {
    const legX = p.padL + 10;
    const legY = p.padT + 10;
    const legW = 148;
    const legH = 66;
    ctx.fillStyle = currentTheme === 'green' ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.92)';
    ctx.strokeStyle = currentTheme === 'green' ? '#cbd5e1' : '#334155';
    ctx.lineWidth = 1;
    ctx.fillRect(legX, legY, legW, legH);
    ctx.strokeRect(legX, legY, legW, legH);
    metrics.sets.forEach((s, idx) => {
      const ly = legY + 17 + idx * 18;
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(legX + 14, ly - 3, 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 10.5px "Fira Code", monospace';
      ctx.fillStyle = currentTheme === 'green' ? '#0f172a' : '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText(`Set ${s.sl} (D=${s.D})`, legX + 24, ly);
    });
  }
}

function initExp6CanvasEvents() {
  if (exp6EventsBound) return;
  const c = document.getElementById('exp6Canvas');
  if (!c) return;
  exp6EventsBound = true;

  c.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = c.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 20;
    exp6ZoomAt(px, py, Math.exp(dy * 0.0018));
  }, { passive: false });

  c.addEventListener('mousedown', (e) => {
    exp6DraggingPan = true;
    exp6PanStart = { x: e.clientX, y: e.clientY };
    c.classList.add('cursor-grabbing');
  });

  window.addEventListener('mousemove', (e) => {
    if (!exp6DraggingPan) return;
    const p = getExp6PlotDims();
    const dx = e.clientX - exp6PanStart.x;
    const dy = e.clientY - exp6PanStart.y;
    const scaleX = (exp6ViewBounds.xMax - exp6ViewBounds.xMin) / p.plotW;
    const scaleY = (exp6ViewBounds.yMax - exp6ViewBounds.yMin) / p.plotH;
    exp6ViewBounds.xMin -= dx * scaleX;
    exp6ViewBounds.xMax -= dx * scaleX;
    exp6ViewBounds.yMin += dy * scaleY;
    exp6ViewBounds.yMax += dy * scaleY;
    exp6PanStart = { x: e.clientX, y: e.clientY };
    renderExp6Canvas();
  });

  window.addEventListener('mouseup', () => {
    if (exp6DraggingPan) {
      exp6DraggingPan = false;
      c.classList.remove('cursor-grabbing');
    }
  });

  // Mobile Touch Pan & Pinch-to-Zoom
  c.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (e.touches.length === 1) {
      exp6DraggingPan = true;
      exp6PinchDist = null;
      exp6PanStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      exp6DraggingPan = false;
      exp6PinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: false });

  c.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && exp6DraggingPan) {
      const p = getExp6PlotDims();
      const dx = e.touches[0].clientX - exp6PanStart.x;
      const dy = e.touches[0].clientY - exp6PanStart.y;
      const scaleX = (exp6ViewBounds.xMax - exp6ViewBounds.xMin) / p.plotW;
      const scaleY = (exp6ViewBounds.yMax - exp6ViewBounds.yMin) / p.plotH;
      exp6ViewBounds.xMin -= dx * scaleX;
      exp6ViewBounds.xMax -= dx * scaleX;
      exp6ViewBounds.yMin += dy * scaleY;
      exp6ViewBounds.yMax += dy * scaleY;
      exp6PanStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      renderExp6Canvas();
    } else if (e.touches.length === 2 && exp6PinchDist) {
      const newDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (newDist > 10) {
        const rect = c.getBoundingClientRect();
        const midX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
        const midY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
        const factor = exp6PinchDist / newDist;
        exp6PinchDist = newDist;
        exp6ZoomAt(midX, midY, factor);
      }
    }
  }, { passive: false });

  c.addEventListener('touchend', () => {
    exp6DraggingPan = false;
    exp6PinchDist = null;
  });
}
