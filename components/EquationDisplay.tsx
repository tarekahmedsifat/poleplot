
import React from 'react';
import { Pole } from '../types';

interface EquationDisplayProps {
  poles: Pole[];
}

const EquationDisplay: React.FC<EquationDisplayProps> = ({ poles }) => {
  if (poles.length === 0) {
    return (
      <div className="flex items-center justify-center py-10 text-slate-600 italic animate-pulse font-mono tracking-widest text-sm">
        WAITING FOR SYSTEM ROOTS...
      </div>
    );
  }

  const formatCoeff = (val: number) => {
    if (val === 0) return "";
    return val > 0 ? `+${val}` : `${val}`;
  };

  const parts = poles.map((p, i) => {
    const isFirst = i === 0;
    const sign = isFirst ? "" : <span className="mx-2 text-slate-700">+</span>;
    
    // Formatting e^(real * t)
    let realPartNode = null;
    if (p.real !== 0) {
      realPartNode = (
        <span className="relative inline-flex items-baseline">
          <span className="italic">e</span>
          <span className="text-[0.6em] -translate-y-[1.1em] font-bold text-indigo-400">
            {p.real === 1 ? 't' : p.real === -1 ? '-t' : `${p.real}t`}
          </span>
        </span>
      );
    }
    
    if (p.isPair && p.imag !== 0) {
      const imagVal = Math.abs(p.imag);
      return (
        <div key={p.id} className="inline-flex items-center group/eq">
          {sign}
          <div className="flex items-baseline gap-1">
            <span className="text-cyan-400 font-bold">A<sub>{i+1}</sub></span>
            {realPartNode}
            <span className="flex items-baseline gap-0.5">
              <span className="italic font-serif">cos</span>
              <span className="text-[0.8em] font-mono font-bold text-slate-300">({imagVal}t)</span>
            </span>
          </div>
        </div>
      );
    } else {
      return (
        <div key={p.id} className="inline-flex items-center group/eq">
          {sign}
          <div className="flex items-baseline gap-1">
            <span className="text-indigo-400 font-bold">C<sub>{i+1}</sub></span>
            {realPartNode || <span className="text-slate-100 font-mono">1</span>}
          </div>
        </div>
      );
    }
  });

  return (
    <div className="space-y-12">
      <div className="flex flex-col items-center">
        <div className="w-full overflow-x-auto custom-scrollbar pb-6 px-4">
          <div className="flex items-center gap-2 text-2xl md:text-4xl font-serif whitespace-nowrap min-h-[80px]">
            <span className="text-slate-500 italic mr-4">y(t) =</span>
            <div className="flex items-center">
              {parts}
            </div>
            <span className="text-slate-600 text-sm italic ml-6">u(t)</span>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-slate-800/50">
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Growth/Decay</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            The <span className="text-indigo-400 font-mono">Real part (σ)</span> of each pole determines if the response converges or explodes. 
            Negative values cause exponential decay.
          </p>
        </div>
        
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Oscillation</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            The <span className="text-cyan-400 font-mono">Imaginary part (ω)</span> dictates the frequency of cycles. 
            Conjugate pairs always produce sinusoidal components.
          </p>
        </div>

        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Residues</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            Constants <span className="text-indigo-400 font-mono">C<sub>n</sub></span> and <span className="text-cyan-400 font-mono">A<sub>n</sub></span> 
            represent initial conditions or input weightings of each mode.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EquationDisplay;
