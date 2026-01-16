
export interface Pole {
  id: string;
  real: number;
  imag: number;
  isPair: boolean; // If true, represents a conjugate pair: real +/- j*imag
}

export interface PlotDimensions {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
}
