// EXPERIMENT 06: LASER DIFFRACTION METHOD — DATA & SOLVER ENGINE
// Supports lines/mm & lines/inch (LPI), blank-row skipping, auto-fit metrics, and localStorage persistence

var EXP6_STORAGE_KEY = 'rankers_exp6_state_v1';

var EXP6_DEFAULT = {
  nRaw: 100,
  nUnit: 'lpmm', // 'lpmm' (lines/mm) or 'lpi' (lines/inch)
  N: 100,        // effective lines per mm
  exactLambdaNm: 532,
  exactLambdaA: 5320,
  sets: [
    {
      sl: 1,
      scalePos: 130,
      offset: 113,
      D: 243,
      color: '#2563eb',
      label: 'Set 1 (D = 243 mm)',
      rows: [
        { n: 1, d1: 15, d2: 15 },
        { n: 2, d1: 27, d2: 27 },
        { n: 3, d1: 40, d2: 40 },
        { n: 4, d1: 54, d2: 54 }
      ]
    },
    {
      sl: 2,
      scalePos: 330,
      offset: 113,
      D: 443,
      color: '#059669',
      label: 'Set 2 (D = 443 mm)',
      rows: [
        { n: 1, d1: 25, d2: 25 },
        { n: 2, d1: 49, d2: 49 },
        { n: 3, d1: 74, d2: 74 },
        { n: 4, d1: 99, d2: 99 }
      ]
    },
    {
      sl: 3,
      scalePos: 430,
      offset: 113,
      D: 543,
      color: '#d97706',
      label: 'Set 3 (D = 543 mm)',
      rows: [
        { n: 1, d1: 28, d2: 28 },
        { n: 2, d1: 57, d2: 57 },
        { n: 3, d1: 86, d2: 86 },
        { n: 4, d1: 114, d2: 114 }
      ]
    }
  ]
};

function saveExp6State() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(EXP6_STORAGE_KEY, JSON.stringify(EXP6_STATE));
    }
  } catch (e) {}
}

function loadExp6State() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(EXP6_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.sets) && parsed.sets.length === 3) {
          return parsed;
        }
      }
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(EXP6_DEFAULT));
}

var EXP6_STATE = loadExp6State();

function getEffectiveN() {
  const raw = Number(EXP6_STATE.nRaw) || 100;
  const eff = EXP6_STATE.nUnit === 'lpi' ? (raw / 25.4) : raw;
  EXP6_STATE.N = eff;
  return eff;
}

function resetExp6Data() {
  EXP6_STATE = JSON.parse(JSON.stringify(EXP6_DEFAULT));
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(EXP6_STORAGE_KEY);
  } catch (e) {}
  if (typeof renderExp6Table === 'function') renderExp6Table();
  if (typeof executeExp6Calculation === 'function') executeExp6Calculation();
  if (typeof exp6AutoFit === 'function') exp6AutoFit();
  else if (typeof renderExp6Canvas === 'function') renderExp6Canvas();
}

function computeExp6Metrics() {
  const N = getEffectiveN();
  let totalLambdaA = 0;
  let count = 0;
  let sumN2 = 0;
  let sumNSin = 0;
  let maxOrder = 1;
  let maxSinTheta = 0.05;

  const computedSets = EXP6_STATE.sets.map(set => {
    const D = Number(set.D) || 1;
    let setSumLambda = 0;
    let setValidCount = 0;
    let setSumN2 = 0;
    let setSumNSin = 0;

    const rows = set.rows.map(r => {
      const d1Raw = r.d1 === '' || r.d1 === null || r.d1 === undefined ? 0 : Number(r.d1);
      const d2Raw = r.d2 === '' || r.d2 === null || r.d2 === undefined ? 0 : Number(r.d2);
      const d1 = isNaN(d1Raw) ? 0 : d1Raw;
      const d2 = isNaN(d2Raw) ? 0 : d2Raw;
      const isActive = (d1 > 0 || d2 > 0);
      const d = (d1 + d2) / 2;
      const sinTheta = isActive ? (d / Math.hypot(d, D)) : 0;
      const lambdaA = isActive ? ((sinTheta / (r.n * N)) * 1e7) : 0;

      if (isActive) {
        totalLambdaA += lambdaA;
        setSumLambda += lambdaA;
        count++;
        setValidCount++;

        sumN2 += r.n * r.n;
        sumNSin += r.n * sinTheta;
        setSumN2 += r.n * r.n;
        setSumNSin += r.n * sinTheta;

        if (r.n > maxOrder) maxOrder = r.n;
        if (sinTheta > maxSinTheta) maxSinTheta = sinTheta;
      }

      return {
        n: r.n,
        d1,
        d2,
        d,
        sinTheta,
        lambdaA,
        isActive
      };
    });

    const setSlope = setSumN2 > 0 ? setSumNSin / setSumN2 : 0;
    return {
      ...set,
      D,
      rows,
      validCount: setValidCount,
      avgLambdaA: setValidCount > 0 ? setSumLambda / setValidCount : 0,
      slope: setSlope,
      slopeLambdaA: (setSlope / N) * 1e7
    };
  });

  const avgLambdaA = count > 0 ? totalLambdaA / count : 0;
  const avgLambdaNm = avgLambdaA / 10;
  const overallSlope = sumN2 > 0 ? sumNSin / sumN2 : 0;
  const slopeLambdaA = (overallSlope / N) * 1e7;
  const percentageError = count > 0
    ? (Math.abs(avgLambdaNm - EXP6_STATE.exactLambdaNm) / EXP6_STATE.exactLambdaNm) * 100
    : 0;

  return {
    N,
    nRaw: Number(EXP6_STATE.nRaw) || 100,
    nUnit: EXP6_STATE.nUnit || 'lpmm',
    sets: computedSets,
    totalLambdaA,
    validCount: count,
    maxOrder,
    maxSinTheta,
    avgLambdaA,
    avgLambdaNm,
    overallSlope,
    slopeLambdaA,
    percentageError
  };
}
