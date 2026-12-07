// NOTES & VIVA REVISION MODULE (Exp 05 & Exp 06)

var activeNotesExp = 'exp5';
var activeNotesView = 'notes'; // 'notes' or 'viva'
var activeNotesPriority = 'all'; // 'all', 'must', 'important', 'extra'
var VIVA_CHECK_KEY = 'rankers_viva_checks_v1';

function loadVivaChecks() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(VIVA_CHECK_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch (e) {}
  return {};
}

function saveVivaChecks(obj) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VIVA_CHECK_KEY, JSON.stringify(obj));
    }
  } catch (e) {}
}

var EXP5_NOTES_CARDS = [
  {
    id: 'sec1-rad',
    section: '1. Thermal Radiation',
    priority: 'must',
    title: 'Thermal Radiation',
    body: `<p>Electromagnetic radiation emitted by a body due to its temperature.</p>
      <ul class="list-disc pl-4 space-y-1">
        <li>Every body above <b>0 K</b> emits thermal radiation.</li>
        <li>Does <b>not</b> require a material medium; travels through vacuum.</li>
      </ul>
      <div class="p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] text-xs"><span class="font-semibold text-[#00288E]">Example:</span> Heat from the Sun reaches Earth through space.</div>`
  },
  {
    id: 'sec1-modes',
    section: '1. Thermal Radiation',
    priority: 'important',
    title: 'Three Modes of Heat Transfer',
    body: `<table class="w-full text-xs border border-[#C4C5D5] rounded overflow-hidden">
        <thead class="bg-[#F4F2FC] text-[#444653]"><tr><th class="p-2 text-left border-b border-[#C4C5D5]">Mode</th><th class="p-2 text-left border-b border-[#C4C5D5]">Meaning</th></tr></thead>
        <tbody class="divide-y divide-[#C4C5D5]">
          <tr><td class="p-2 font-semibold">Conduction</td><td class="p-2">Through material without bulk movement</td></tr>
          <tr><td class="p-2 font-semibold">Convection</td><td class="p-2">Through bulk movement of fluids</td></tr>
          <tr><td class="p-2 font-semibold">Radiation</td><td class="p-2">Through electromagnetic waves</td></tr>
        </tbody>
      </table>
      <div class="text-xs text-[#006A61] font-semibold">Viva point: Radiation is the only mode requiring no material medium.</div>`
  },
  {
    id: 'sec2-bb',
    section: '2. Black Body & Emissivity',
    priority: 'must',
    title: 'Black Body & Properties',
    body: `<p>An ideal body that absorbs all incident radiation, irrespective of wavelength and direction, and is a perfect emitter at a given temperature.</p>
      <div class="grid grid-cols-2 gap-1.5 font-mono text-xs bg-[#F4F2FC] p-2.5 rounded border border-[#C4C5D5]">
        <div>Absorptivity (&alpha;) = <b>1</b></div>
        <div>Reflectivity (&rho;) = <b>0</b></div>
        <div>Transmissivity (&tau;) = <b>0</b></div>
        <div>Emissivity (&epsilon;) = <b>1</b></div>
      </div>`
  },
  {
    id: 'sec2-eps',
    section: '2. Black Body & Emissivity',
    priority: 'must',
    title: 'Emissivity (&epsilon;) in Practical',
    body: `<p>Ratio of emissive power of a real body to that of a black body at the same temperature (0 &le; &epsilon; &le; 1).</p>
      <div class="p-2.5 rounded bg-[#EFEFFF] border border-[#C4C5D5] font-mono text-xs space-y-1 text-[#002584]">
        <div>&epsilon; = E<sub>real</sub> / E<sub>black body</sub></div>
        <div class="font-bold text-sm">Practical Value: &epsilon; = 0.24 (Nickel Cathode)</div>
      </div>`
  },
  {
    id: 'sec2-art',
    section: '2. Black Body & Emissivity',
    priority: 'important',
    title: 'Absorptivity, Reflectivity & Transmissivity',
    body: `<ul class="list-disc pl-4 space-y-1">
        <li><b>Absorptivity (&alpha;):</b> Fraction of incident radiation absorbed.</li>
        <li><b>Reflectivity (&rho;):</b> Fraction reflected.</li>
        <li><b>Transmissivity (&tau;):</b> Fraction transmitted.</li>
      </ul>
      <div class="p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] font-mono text-xs flex justify-between">
        <span>Opaque: <b>&alpha; + &rho; = 1</b></span>
        <span>General: <b>&alpha; + &rho; + &tau; = 1</b></span>
      </div>`
  },
  {
    id: 'sec3-law',
    section: '3. Stefan-Boltzmann Law',
    priority: 'must',
    title: 'Stefan-Boltzmann Law & Constant',
    body: `<p>Total radiant energy emitted per unit time per unit surface area of a black body is directly proportional to the 4th power of its absolute temperature (T in Kelvin).</p>
      <div class="p-2.5 rounded bg-[#EFEFFF] border border-[#C4C5D5] font-mono text-xs space-y-1 text-[#002584]">
        <div>Black body: <b>E = &sigma;T⁴</b> &nbsp;|&nbsp; Real body: <b>E = &epsilon;&sigma;T⁴</b></div>
        <div>Total Power: <b>P = &epsilon;&sigma;ST⁴</b></div>
        <div class="font-bold">&sigma; = 5.67 &times; 10⁻⁸ W&middot;m⁻²&middot;K⁻⁴</div>
      </div>`
  },
  {
    id: 'sec3-t4',
    section: '3. Stefan-Boltzmann Law',
    priority: 'must',
    title: 'Why T⁴ & Temperature Doubling?',
    body: `<p>Integrating Planck's black-body spectral energy density over all wavelengths yields total emissive power proportional to <b>T⁴</b>.</p>
      <div class="p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] font-mono text-xs">
        If T doubles (2T): <b>P₂ = 2⁴ P₁ = 16 P₁</b> (16&times; power)
      </div>
      <div class="text-xs text-[#444653]">Absolute Temp (Kelvin required): <span class="font-mono font-semibold">K = &deg;C + 273.15</span></div>`
  },
  {
    id: 'sec4-app',
    section: '4. Experimental Apparatus',
    priority: 'must',
    title: 'Apparatus, Tungsten & Vacuum Diode',
    body: `<ul class="list-disc pl-4 space-y-1">
        <li><b>Setup:</b> Digital voltmeter, digital ammeter, 0–12 V / 2 A supply, Nickel cathode sleeve (vacuum diode <b>EZ-81</b>).</li>
        <li><b>Why Tungsten:</b> Very high melting point; resistance rises predictably with temperature.</li>
        <li><b>Why Vacuum Diode:</b> Evacuated envelope eliminates heat loss by convection and gas conduction.</li>
      </ul>`
  },
  {
    id: 'sec4-therm',
    section: '4. Experimental Apparatus',
    priority: 'important',
    title: 'Thermionic Emission vs Thermal Radiation',
    body: `<p><b>Thermionic Emission:</b> Emission of <i>electrons</i> from a heated metal surface when they gain enough thermal energy to escape.</p>
      <div class="p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] text-xs font-medium text-[#1A1B22]">
        <b>Distinction:</b> Thermionic emission emits <b>electrons</b>; thermal radiation emits <b>electromagnetic waves</b>.
      </div>`
  },
  {
    id: 'sec5-elec',
    section: '5. Electrical Concepts',
    priority: 'must',
    title: 'Joule Heating & Resistance vs Temp',
    body: `<p><b>Joule Heating:</b> Electrical energy converted to heat (<span class="font-mono font-semibold">P = V &middot; I</span>). By Ohm's Law, <span class="font-mono font-semibold">V = I &middot; R</span>.</p>
      <ul class="list-disc pl-4 space-y-1 text-xs">
        <li>Higher T &rarr; stronger lattice vibrations &rarr; more electron scattering &rarr; lower mobility &rarr; <b>higher R<sub>T</sub></b>.</li>
        <li>Measured <b>R<sub>T</sub>/R<sub>300</sub></b> maps directly to <b>T (K)</b> via the calibration curve.</li>
      </ul>`
  },
  {
    id: 'sec6-net',
    section: '6. Net Thermal Radiation',
    priority: 'important',
    title: 'Net Radiative Power',
    body: `<p>Difference between radiation emitted by the body (T) and absorbed from surroundings (T₀):</p>
      <div class="p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] font-mono text-xs">
        P<sub>net</sub> = &sigma;S(T⁴ &minus; T₀⁴) &nbsp;(with &epsilon; for real grey bodies)
      </div>
      <p class="text-xs text-[#444653]">At thermal equilibrium (T = T₀), net radiative heat transfer is zero.</p>`
  },
  {
    id: 'sec9-extra',
    section: '9. Extra Concepts',
    priority: 'extra',
    title: 'Extra Viva Follow-ups',
    body: `<ul class="list-disc pl-4 space-y-1 text-xs">
        <li><b>Kirchhoff's Law:</b> Good absorbers are good emitters (&alpha; = &epsilon; at thermal equilibrium).</li>
        <li><b>Grey Body:</b> Real body whose emissivity &epsilon; (&lt; 1) is constant across wavelengths.</li>
        <li><b>Heat vs Temperature:</b> Heat is energy in transit (J); Temperature measures average thermal state (K).</li>
      </ul>`
  }
];

var EXP5_VIVA_LIST = [
  { id: 'v1', level: 'must', text: 'Thermal radiation & vacuum propagation' },
  { id: 'v2', level: 'must', text: 'Black body properties (α=1, ρ=0, τ=0, ε=1)' },
  { id: 'v3', level: 'must', text: 'Emissivity value in practical (ε = 0.24)' },
  { id: 'v4', level: 'must', text: 'Stefan-Boltzmann law (E = σT⁴, P = εσST⁴)' },
  { id: 'v5', level: 'must', text: 'Stefan constant (5.67 × 10⁻⁸ W·m⁻²·K⁻⁴)' },
  { id: 'v6', level: 'must', text: 'Why T⁴ & doubling T gives 16P' },
  { id: 'v7', level: 'must', text: 'Why Tungsten & Vacuum diode are used' },
  { id: 'v8', level: 'must', text: 'Joule heating (P=VI) & why R increases with T' },
  { id: 'v9', level: 'important', text: 'Absorptivity, reflectivity, transmissivity (α+ρ+τ=1)' },
  { id: 'v10', level: 'important', text: 'Thermionic emission vs Thermal radiation' },
  { id: 'v11', level: 'important', text: 'Net radiation P = σS(T⁴ - T₀⁴) & Kelvin scale' },
  { id: 'v12', level: 'extra', text: 'Kirchhoff law, Grey body & Black-body spectrum' }
];

var EXP5_VIVA_QA = [
  {
    qno: 'Q1',
    q: 'What is the objective of this experiment?',
    a: 'To determine and verify the Stefan-Boltzmann constant by studying the thermal radiation emitted by a heated tungsten cathode.'
  },
  {
    qno: 'Q2',
    q: 'State Stefan-Boltzmann law.',
    a: 'It states that the total radiant power emitted per unit area of a black body is directly proportional to the fourth power of its absolute temperature.<div class="mt-2 p-2.5 rounded bg-[#EFEFFF] border border-[#C4C5D5] font-mono text-xs font-bold text-[#002584]">E = &sigma;T⁴</div>'
  },
  {
    qno: 'Q3',
    q: 'What is thermal radiation?',
    a: 'Thermal radiation is the electromagnetic radiation emitted by a body due to its temperature.'
  },
  {
    qno: 'Q4',
    q: 'What is a black body?',
    a: 'A black body is an ideal body that absorbs all incident radiation, irrespective of wavelength and direction, and emits the maximum possible radiation at a given temperature.'
  },
  {
    qno: 'Q5',
    q: 'What is emissivity?',
    a: 'Emissivity is the ratio of the emissive power of a real body to that of a black body at the same temperature.<div class="mt-2 p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] font-mono text-xs font-semibold text-[#1A1B22]">&epsilon; = E<sub>real</sub> / E<sub>black body</sub></div>'
  },
  {
    qno: 'Q9',
    q: 'What are the three modes of heat transfer?',
    a: '<ul class="list-disc pl-4 space-y-0.5"><li>Conduction</li><li>Convection</li><li>Radiation</li></ul>'
  },
  {
    qno: 'Q10',
    q: 'Which mode of heat transfer does not require a material medium?',
    a: 'Radiation, because electromagnetic waves can travel through a vacuum.'
  },
  {
    qno: 'Q12',
    q: 'Why do we use a tungsten filament?',
    a: 'Tungsten has a very high melting point and can withstand high temperatures, making it suitable for high-temperature experiments.'
  },
  {
    qno: 'Q21',
    q: 'Why does the resistance of tungsten increase with temperature?',
    a: 'As temperature increases, the vibrations of the metal lattice increase. This causes more scattering of conduction electrons, increasing electrical resistance.'
  },
  {
    qno: 'Q25',
    q: 'Why is absolute temperature used instead of Celsius?',
    a: 'Because Stefan-Boltzmann law depends on absolute temperature, measured in Kelvin. Kelvin starts from absolute zero.'
  },
  {
    qno: 'Q27',
    q: 'What happens to the radiated power if the temperature doubles?',
    a: 'Since P &prop; T⁴, radiated power becomes 16 times greater:<div class="mt-2 p-2.5 rounded bg-[#EFEFFF] border border-[#C4C5D5] font-mono text-xs font-bold text-[#002584]">P₂ = 2⁴ P₁ = 16 P₁</div>'
  }
];

function switchNotesView(view) {
  activeNotesView = view;
  const bn = document.getElementById('notes-view-notes');
  const bv = document.getElementById('notes-view-viva');
  const pBar = document.getElementById('notes-priority-bar');
  if (bn && bv) {
    bn.className = view === 'notes'
      ? 'px-3 py-1.5 rounded-sm text-xs font-semibold bg-[#00288E] text-white transition'
      : 'px-3 py-1.5 rounded-sm text-xs font-medium text-[#444653] hover:text-[#1A1B22] transition';
    bv.className = view === 'viva'
      ? 'px-3 py-1.5 rounded-sm text-xs font-semibold bg-[#00288E] text-white transition'
      : 'px-3 py-1.5 rounded-sm text-xs font-medium text-[#444653] hover:text-[#1A1B22] transition';
  }
  if (pBar) {
    if (view === 'viva') pBar.classList.add('hidden');
    else pBar.classList.remove('hidden');
  }
  renderNotesSection();
}

function toggleAllVivaQA(openState) {
  const area = document.getElementById('notes-content-area');
  if (!area || !area.querySelectorAll) return;
  area.querySelectorAll('details.viva-qa-item').forEach(d => { d.open = !!openState; });
}

function switchNotesExp(exp) {
  activeNotesExp = exp;
  const b5 = document.getElementById('notes-exp-btn-5');
  const b6 = document.getElementById('notes-exp-btn-6');
  if (b5 && b6) {
    b5.className = exp === 'exp5'
      ? 'px-3 py-1.5 rounded-sm text-xs font-semibold bg-[#00288E] text-white transition'
      : 'px-3 py-1.5 rounded-sm text-xs font-medium text-[#444653] hover:text-[#1A1B22] transition';
    b6.className = exp === 'exp6'
      ? 'px-3 py-1.5 rounded-sm text-xs font-semibold bg-[#00288E] text-white transition'
      : 'px-3 py-1.5 rounded-sm text-xs font-medium text-[#444653] hover:text-[#1A1B22] transition';
  }
  renderNotesSection();
}

function filterNotesPriority(p) {
  activeNotesPriority = p;
  ['all', 'must', 'important', 'extra'].forEach(k => {
    const btn = document.getElementById(`notes-prio-${k}`);
    if (!btn) return;
    btn.className = k === p
      ? 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#00288E] text-white transition'
      : 'px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-[#C4C5D5] text-[#444653] hover:text-[#1A1B22] transition';
  });
  renderNotesSection();
}

function toggleVivaCheck(id) {
  const checks = loadVivaChecks();
  checks[id] = !checks[id];
  saveVivaChecks(checks);
  renderNotesSection();
}

function priorityBadgeHtml(p) {
  if (p === 'must') return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#FFDAD6] text-[#93000A]">Must Know</span>';
  if (p === 'important') return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#FFDCC3] text-[#4D2600]">Important</span>';
  return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#86F2E4] text-[#003732]">Extra</span>';
}

function renderNotesSection() {
  const body = document.getElementById('notes-content-area');
  if (!body) return;

  if (activeNotesExp === 'exp6') {
    body.innerHTML = `
      <div class="bg-white border border-[#C4C5D5] rounded-lg p-6 ambient-card space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="font-headline text-lg font-semibold text-[#1A1B22]">Experiment 06: Laser Diffraction — ${activeNotesView === 'viva' ? 'Viva Questions' : 'Quick Notes'}</h3>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFEFFF] text-[#002584]">Ready for Exp 06 Material</span>
        </div>
        <p class="text-xs text-[#444653]">Send your Experiment 06 notes or viva questions whenever ready to populate this section. Core formula summary:</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
          <div class="p-3 rounded bg-[#F4F2FC] border border-[#C4C5D5]"><b>Grating Eq:</b> &lambda; = sin &theta; / (n &middot; N)</div>
          <div class="p-3 rounded bg-[#F4F2FC] border border-[#C4C5D5]"><b>Angle:</b> sin &theta; = d / &radic;(d² + D²)</div>
          <div class="p-3 rounded bg-[#EFEFFF] border border-[#C4C5D5] text-[#002584]"><b>Green Laser:</b> 532 nm = 5320 &Aring;</div>
        </div>
      </div>`;
    return;
  }

  if (activeNotesView === 'viva') {
    const qaHtml = EXP5_VIVA_QA.map(item => `
      <details class="viva-qa-item bg-white border border-[#C4C5D5] rounded-lg overflow-hidden ambient-card">
        <summary class="px-4 py-3.5 cursor-pointer flex items-center justify-between gap-3 hover:bg-[#F4F2FC] transition">
          <div class="flex items-center gap-2.5">
            <span class="px-2 py-0.5 rounded bg-[#EFEFFF] text-[#002584] font-mono text-xs font-bold shrink-0">${item.qno}</span>
            <span class="text-xs sm:text-sm font-semibold text-[#1A1B22]">${item.q}</span>
          </div>
          <span class="text-[11px] font-medium text-[#444653] shrink-0">Answer</span>
        </summary>
        <div class="px-4 pb-4 pt-2 border-t border-[#C4C5D5] text-xs sm:text-sm text-[#444653] leading-relaxed bg-[#F8F9FC]">
          ${item.a}
        </div>
      </details>
    `).join('');

    body.innerHTML = `
      <div class="bg-white border border-[#C4C5D5] rounded-lg p-4 ambient-card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-headline text-base font-semibold text-[#1A1B22]">Experiment 05 — Viva Questions (${EXP5_VIVA_QA.length} Questions)</h3>
          <p class="text-xs text-[#444653]">Click any question to reveal or hide its answer for self-testing</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button onclick="toggleAllVivaQA(true)" class="px-3 py-1.5 rounded bg-[#EFEFFF] hover:bg-[#DDE1FF] text-[#002584] text-xs font-semibold border border-[#C4C5D5] transition">Show All</button>
          <button onclick="toggleAllVivaQA(false)" class="px-3 py-1.5 rounded bg-white hover:bg-[#F4F2FC] text-[#1A1B22] text-xs font-medium border border-[#C4C5D5] transition">Hide All</button>
        </div>
      </div>
      <div class="space-y-3">
        ${qaHtml}
      </div>
    `;
    return;
  }

  const cards = EXP5_NOTES_CARDS.filter(c => activeNotesPriority === 'all' || c.priority === activeNotesPriority);
  const checks = loadVivaChecks();

  const cardsHtml = cards.map(c => `
    <article class="bg-white border border-[#C4C5D5] rounded-lg p-4 sm:p-5 ambient-card flex flex-col gap-2.5">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-mono text-[#444653]">${c.section}</span>
        ${priorityBadgeHtml(c.priority)}
      </div>
      <h3 class="font-headline text-base font-semibold text-[#1A1B22]">${c.title}</h3>
      <div class="text-xs sm:text-sm text-[#444653] leading-relaxed space-y-2">${c.body}</div>
    </article>
  `).join('');

  const vivaFiltered = EXP5_VIVA_LIST.filter(v => activeNotesPriority === 'all' || v.level === activeNotesPriority);
  const vivaHtml = vivaFiltered.map(v => {
    const checked = !!checks[v.id];
    return `
      <label class="flex items-center gap-2.5 p-2.5 rounded bg-[#F4F2FC] border border-[#C4C5D5] cursor-pointer hover:bg-[#EEEDF7] transition text-xs">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleVivaCheck('${v.id}')" class="rounded text-[#00288E] focus:ring-[#00288E]">
        <span class="flex-1 ${checked ? 'line-through text-[#757684]' : 'text-[#1A1B22] font-medium'}">${v.text}</span>
        ${priorityBadgeHtml(v.level)}
      </label>
    `;
  }).join('');

  body.innerHTML = `
    <!-- Core Idea Banner -->
    <div class="p-4 rounded-lg bg-[#EFEFFF] border border-[#C4C5D5] flex flex-wrap items-center justify-between gap-3">
      <div class="space-y-0.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-[#002584]">The Core Idea • Experiment 05</div>
        <div class="text-xs sm:text-sm text-[#1A1B22]">A heated filament emits thermal radiation governed by the Stefan-Boltzmann fourth-power law.</div>
      </div>
      <div class="px-3 py-1.5 rounded bg-[#00288E] text-white font-mono text-sm font-bold">P &prop; T⁴</div>
    </div>

    <!-- 2-Column Concept Cards -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      ${cardsHtml}
    </div>

    <!-- Side-by-Side Formulas & Constants -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <article class="bg-white border border-[#C4C5D5] rounded-lg p-4 sm:p-5 ambient-card space-y-3">
        <h3 class="font-headline text-base font-semibold text-[#1A1B22]">7. Important Formula Revision</h3>
        <table class="w-full text-xs border border-[#C4C5D5] rounded overflow-hidden">
          <thead class="bg-[#F4F2FC] text-[#444653]"><tr><th class="p-2 text-left border-b border-[#C4C5D5]">Concept</th><th class="p-2 text-left border-b border-[#C4C5D5]">Formula</th></tr></thead>
          <tbody class="divide-y divide-[#C4C5D5] mono">
            <tr><td class="p-2 font-sans">Black-body emissive power</td><td class="p-2 font-semibold text-[#00288E]">E = &sigma;T⁴</td></tr>
            <tr><td class="p-2 font-sans">Real-body emissive power</td><td class="p-2 font-semibold text-[#00288E]">E = &epsilon;&sigma;T⁴</td></tr>
            <tr><td class="p-2 font-sans">Total radiated power</td><td class="p-2 font-semibold text-[#00288E]">P = &epsilon;&sigma;ST⁴</td></tr>
            <tr><td class="p-2 font-sans">Net black-body radiation</td><td class="p-2 font-semibold">P = &sigma;S(T⁴ &minus; T₀⁴)</td></tr>
            <tr><td class="p-2 font-sans">Electrical power &amp; Ohm's law</td><td class="p-2 font-semibold">P = VI, V = IR</td></tr>
            <tr><td class="p-2 font-sans">Emissivity</td><td class="p-2 font-semibold">&epsilon; = E<sub>r</sub> / E<sub>b</sub></td></tr>
          </tbody>
        </table>
      </article>

      <article class="bg-white border border-[#C4C5D5] rounded-lg p-4 sm:p-5 ambient-card space-y-3">
        <h3 class="font-headline text-base font-semibold text-[#1A1B22]">8. Must-Remember Values</h3>
        <table class="w-full text-xs border border-[#C4C5D5] rounded overflow-hidden">
          <thead class="bg-[#F4F2FC] text-[#444653]"><tr><th class="p-2 text-left border-b border-[#C4C5D5]">Quantity</th><th class="p-2 text-left border-b border-[#C4C5D5]">Value</th></tr></thead>
          <tbody class="divide-y divide-[#C4C5D5] mono">
            <tr><td class="p-2 font-sans">Stefan-Boltzmann constant (&sigma;)</td><td class="p-2 font-bold text-[#00288E]">5.67 &times; 10⁻⁸ W&middot;m⁻²&middot;K⁻⁴</td></tr>
            <tr><td class="p-2 font-sans">Emissivity in practical (&epsilon;)</td><td class="p-2 font-bold">0.24</td></tr>
            <tr><td class="p-2 font-sans">Cold resistance (R<sub>300</sub>)</td><td class="p-2 font-bold">0.6 &Omega;</td></tr>
            <tr><td class="p-2 font-sans">Cathode radius (r)</td><td class="p-2 font-bold">0.31 &times; 10⁻² m</td></tr>
            <tr><td class="p-2 font-sans">Cathode length (l)</td><td class="p-2 font-bold">3.12 &times; 10⁻² m</td></tr>
          </tbody>
        </table>
      </article>
    </div>

    <!-- Last-Minute Viva Checklist -->
    <article class="bg-white border border-[#C4C5D5] rounded-lg p-4 sm:p-5 ambient-card space-y-3">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <h3 class="font-headline text-base font-semibold text-[#1A1B22]">9. Last-Minute Viva Revision Checklist</h3>
        <span class="text-xs text-[#444653]">Progress saved automatically</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        ${vivaHtml}
      </div>
    </article>
  `;
}
