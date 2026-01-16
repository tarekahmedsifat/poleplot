
import React, { useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, Info, Activity, Compass, Zap, Layers, Binary, Edit3, TrendingUp, Gauge } from 'lucide-react';
import { Pole } from './types';
import SPlanePlot from './components/SPlanePlot';
import TimeResponsePlot from './components/TimeResponsePlot';
import EquationDisplay from './components/EquationDisplay';
import SystemCharacteristics from './components/SystemCharacteristics';
import { findRoots, processRootsToPoles } from './mathUtils';

type InputMode = 'poles' | 'poly';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('poles');
  const [poles, setPoles] = useState<Pole[]>([
    { id: '1', real: -0.5, imag: 2, isPair: true },
    { id: '2', real: -1, imag: 0, isPair: false }
  ]);
  const [polyCoeffs, setPolyCoeffs] = useState<string>("1 2 5"); // s^2 + 2s + 5

  const addPole = () => {
    const newPole: Pole = {
      id: Math.random().toString(36).substr(2, 9),
      real: -1,
      imag: 0,
      isPair: false
    };
    setPoles(prev => [...prev, newPole]);
  };

  const updatePole = useCallback((id: string, updates: Partial<Pole>) => {
    setPoles(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const removePole = (id: string) => {
    setPoles(prev => prev.filter(p => p.id !== id));
  };

  // Synchronize polynomial input to poles
  useEffect(() => {
    if (inputMode === 'poly') {
      const coeffs = polyCoeffs.trim().split(/\s+/).map(Number).filter(n => !isNaN(n));
      if (coeffs.length > 1) {
        const rawRoots = findRoots(coeffs);
        const nextPoles = processRootsToPoles(rawRoots);
        setPoles(nextPoles);
      }
    }
  }, [polyCoeffs, inputMode]);

  const isStable = poles.every(p => p.real < 0);
  const isUnstable = poles.some(p => p.real > 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      <header className="w-full px-6 py-6 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg">
              <Activity className="text-indigo-400 w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-cyan-300 to-emerald-300">
              LTI System Explorer
            </h1>
          </div>
          <p className="text-slate-500 text-xs font-medium">
            Analyze systems via pole locations or characteristic polynomials.
          </p>
        </div>
        
        <div className={`px-4 py-2 rounded-full border text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-all duration-500 ${
          isUnstable ? 'bg-red-500/10 border-red-500/50 text-red-400' : 
          isStable && poles.length > 0 ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 
          'bg-amber-500/10 border-amber-500/50 text-amber-400'
        }`}>
          <div className={`w-2 h-2 rounded-full animate-pulse ${
            isUnstable ? 'bg-red-500' : isStable && poles.length > 0 ? 'bg-emerald-500' : 'bg-amber-500'
          }`} />
          System {isUnstable ? 'Unstable' : isStable && poles.length > 0 ? 'Asymptotically Stable' : 'Marginally Stable/Empty'}
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 w-full overflow-hidden">
        {/* Controls Panel - Sticky Sidebar */}
        <div className="lg:col-span-4 border-r border-slate-800 bg-slate-950 overflow-y-auto custom-scrollbar lg:h-[calc(100vh-84px)]">
          <div className="p-6 space-y-8">
            <section>
              <div className="flex p-1 bg-slate-900 rounded-xl mb-8 border border-slate-800">
                <button 
                  onClick={() => setInputMode('poles')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${inputMode === 'poles' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <Edit3 className="w-4 h-4" /> Poles
                </button>
                <button 
                  onClick={() => setInputMode('poly')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${inputMode === 'poly' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <Binary className="w-4 h-4" /> Polynomial
                </button>
              </div>

              {inputMode === 'poles' ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold flex items-center gap-2 text-slate-200">
                      <Layers className="w-5 h-5 text-indigo-400" />
                      Poles Config
                    </h2>
                    <button 
                      onClick={addPole}
                      className="group relative flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg transition-all active:scale-95 shadow-lg shadow-indigo-900/20"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-xs font-bold">Add</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {poles.length === 0 && (
                      <div className="text-center py-12 px-6 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500">
                        <p className="font-medium italic">No poles defined</p>
                      </div>
                    )}
                    {poles.map((pole) => (
                      <div key={pole.id} className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 hover:border-indigo-500/30 transition-colors group relative">
                        <button 
                          onClick={() => removePole(pole.id)}
                          className="absolute top-3 right-3 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Real (σ)</label>
                            <input 
                              type="number" step="0.1" value={pole.real}
                              onChange={(e) => updatePole(pole.id, { real: parseFloat(e.target.value) || 0 })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-mono focus:border-indigo-500/50 outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Imag (jω)</label>
                            <input 
                              type="number" step="0.1" value={pole.imag}
                              disabled={!pole.isPair && pole.imag === 0}
                              onChange={(e) => updatePole(pole.id, { imag: parseFloat(e.target.value) || 0 })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-mono focus:border-indigo-500/50 outline-none disabled:opacity-30"
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" className="sr-only peer" checked={pole.isPair}
                            onChange={(e) => updatePole(pole.id, { isPair: e.target.checked, imag: e.target.checked && pole.imag === 0 ? 1 : pole.imag })}
                          />
                          <div className="w-8 h-4 bg-slate-700 rounded-full peer peer-checked:bg-indigo-600 after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4 relative" />
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Complex Pair</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-slate-200">
                    <Binary className="w-5 h-5 text-cyan-400" />
                    Denominator Coeffs
                  </h2>
                  <div className="space-y-3">
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed uppercase tracking-wider">
                      Enter coefficients from highest power to constant term.
                    </p>
                    <textarea 
                      value={polyCoeffs}
                      onChange={(e) => setPolyCoeffs(e.target.value)}
                      placeholder="e.g. 1 2 5 for s^2 + 2s + 5"
                      className="w-full h-32 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm font-mono focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all resize-none placeholder:text-slate-700"
                    />
                    <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3">
                       <p className="text-[10px] text-cyan-400 font-mono italic">
                         Current: {polyCoeffs.trim().split(/\s+/).reverse().map((c, i) => `${c}s^${i}`).reverse().join(' + ')}
                       </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Visualization Area - Full Edge Expansion */}
        <div className="lg:col-span-8 flex flex-col bg-slate-950 overflow-y-auto custom-scrollbar lg:h-[calc(100vh-84px)]">
          {/* Main Plots - Each in its own row, flush to edges */}
          <div className="flex flex-col w-full">
            <section className="bg-slate-900 border-b border-slate-800 h-[350px] md:h-[450px] flex flex-col group overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/80 backdrop-blur-sm z-10">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">S-Plane View</h3>
                <Compass className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
              </div>
              <div className="flex-1 w-full h-full">
                <SPlanePlot poles={poles} onPoleUpdate={updatePole} />
              </div>
            </section>
            
            <section className="bg-slate-900 border-b border-slate-800 h-[350px] md:h-[450px] flex flex-col group overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/80 backdrop-blur-sm z-10">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Impulse h(t)</h3>
                <Zap className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
              </div>
              <div className="flex-1 w-full h-full">
                <TimeResponsePlot poles={poles} type="impulse" />
              </div>
            </section>

            <section className="bg-slate-900 border-b border-slate-800 h-[350px] md:h-[450px] flex flex-col group overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/80 backdrop-blur-sm z-10">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Step g(t)</h3>
                <TrendingUp className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 transition-colors" />
              </div>
              <div className="flex-1 w-full h-full">
                <TimeResponsePlot poles={poles} type="step" />
              </div>
            </section>
          </div>

          {/* Equation and Characteristics Row */}
          <div className="grid grid-cols-1 xl:grid-cols-1 gap-0 border-b border-slate-800">
             {/* Mathematical Model Card */}
             <section className="p-8 lg:p-12 relative overflow-hidden flex flex-col border-r border-slate-800 bg-slate-950/40">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
                <div className="w-full flex items-center gap-4 mb-8">
                   <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] whitespace-nowrap">Mathematical Model</h3>
                   <div className="h-[1px] flex-1 bg-slate-800" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <EquationDisplay poles={poles} />
                </div>
             </section>

             {/* Characteristics Card */}
             <section className="p-8 lg:p-12 relative overflow-hidden flex flex-col bg-slate-950/60">
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] -ml-32 -mb-32 pointer-events-none" />
                <div className="w-full flex items-center gap-4 mb-8">
                   <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] whitespace-nowrap">Performance Metrics</h3>
                   <div className="h-[1px] flex-1 bg-slate-800" />
                   <Gauge className="w-4 h-4 text-emerald-500/50" />
                </div>
                <div className="flex-1">
                  <SystemCharacteristics poles={poles} />
                </div>
             </section>
          </div>

          <footer className="px-8 py-6 text-center bg-slate-950">
            <p className="text-slate-600 text-[9px] font-bold uppercase tracking-[0.5em]">LTI Engine &bull; Interactive Analysis</p>
          </footer>
        </div>
      </main>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #334155; }
      `}</style>
    </div>
  );
};

export default App;
