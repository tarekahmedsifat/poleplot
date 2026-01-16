
/**
 * Simple complex number operations
 */
export interface Complex {
  real: number;
  imag: number;
}

const add = (a: Complex, b: Complex): Complex => ({ real: a.real + b.real, imag: a.imag + b.imag });
const sub = (a: Complex, b: Complex): Complex => ({ real: a.real - b.real, imag: a.imag - b.imag });
const mul = (a: Complex, b: Complex): Complex => ({
  real: a.real * b.real - a.imag * b.imag,
  imag: a.real * b.imag + a.imag * b.real,
});
const div = (a: Complex, b: Complex): Complex => {
  const d = b.real * b.real + b.imag * b.imag;
  return {
    real: (a.real * b.real + a.imag * b.imag) / d,
    imag: (a.imag * b.real - a.real * b.imag) / d,
  };
};

/**
 * Finds roots of a polynomial using the Durand-Kerner method.
 * Coefficients are ordered from highest power to lowest: a_n*s^n + ... + a_0
 */
export function findRoots(coeffs: number[]): Complex[] {
  // Remove leading zeros
  let a = [...coeffs];
  while (a.length > 0 && Math.abs(a[0]) < 1e-12) a.shift();
  
  const n = a.length - 1;
  if (n <= 0) return [];
  
  // Normalize: ensure leading coefficient is 1
  const lead = a[0];
  const poly = a.map(c => c / lead);
  
  // Initial guesses: complex numbers on a slightly shifted unit circle
  let roots: Complex[] = Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n + 0.5;
    const r = 0.4 + 0.6 * Math.random(); // Randomize radius slightly to break symmetry
    return { real: r * Math.cos(angle), imag: r * Math.sin(angle) };
  });

  const maxIter = 100;
  const tol = 1e-10;

  for (let iter = 0; iter < maxIter; iter++) {
    let maxChange = 0;
    const nextRoots = [...roots];

    for (let i = 0; i < n; i++) {
      // Evaluate P(roots[i])
      let pVal: Complex = { real: 1, imag: 0 }; // Start with lead term s^n
      for (let j = 1; j <= n; j++) {
        pVal = add(mul(pVal, roots[i]), { real: poly[j], imag: 0 });
      }

      // Evaluate Denominator: product (roots[i] - roots[j]) for j != i
      let denom: Complex = { real: 1, imag: 0 };
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        denom = mul(denom, sub(roots[i], roots[j]));
      }

      const delta = div(pVal, denom);
      nextRoots[i] = sub(roots[i], delta);
      maxChange = Math.max(maxChange, Math.sqrt(delta.real ** 2 + delta.imag ** 2));
    }

    roots = nextRoots;
    if (maxChange < tol) break;
  }

  return roots.map(r => ({
    real: Math.abs(r.real) < 1e-8 ? 0 : parseFloat(r.real.toFixed(4)),
    imag: Math.abs(r.imag) < 1e-8 ? 0 : parseFloat(r.imag.toFixed(4)),
  }));
}

/**
 * Groups raw roots into the Pole format (identifying conjugate pairs)
 */
import { Pole } from './types';

export function processRootsToPoles(roots: Complex[]): Pole[] {
  const poles: Pole[] = [];
  const used = new Array(roots.length).fill(false);

  for (let i = 0; i < roots.length; i++) {
    if (used[i]) continue;

    const r1 = roots[i];
    let foundPair = false;

    // Look for a conjugate pair
    if (Math.abs(r1.imag) > 1e-4) {
      for (let j = i + 1; j < roots.length; j++) {
        if (used[j]) continue;
        const r2 = roots[j];
        if (Math.abs(r1.real - r2.real) < 1e-2 && Math.abs(r1.imag + r2.imag) < 1e-2) {
          poles.push({
            id: Math.random().toString(36).substr(2, 9),
            real: r1.real,
            imag: Math.abs(r1.imag),
            isPair: true
          });
          used[i] = true;
          used[j] = true;
          foundPair = true;
          break;
        }
      }
    }

    if (!foundPair) {
      poles.push({
        id: Math.random().toString(36).substr(2, 9),
        real: r1.real,
        imag: r1.imag,
        isPair: false
      });
      used[i] = true;
    }
  }

  return poles;
}
