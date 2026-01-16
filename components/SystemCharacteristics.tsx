
import React, { useMemo } from 'react';
import { Pole } from '../types';
import { Timer, Zap, ArrowUpCircle, Target } from 'lucide-react';

interface SystemCharacteristicsProps {
  poles: Pole[];
}

const SystemCharacteristics: React.FC<SystemCharacteristicsProps> = ({ poles }) => {
  const metrics = useMemo(() => {
    if (poles.length === 0) return null;

    const isStable = poles.every(p => p.real < 0);
    if (!isStable) return { unstable: true };

    // Numerical estimation of step response metrics
    const tMax = 30;
    const dt = 0.05;
    const steps = Math.floor(tMax / dt);
    
    let y_values: number[] = [];
    let y_ss = 0;

    // Steady State value: Sum of -1/p_i for step response
    poles.forEach(p => {
      if (p.isPair) {
        y_ss += 2 * (-p.real) / (p.real * p.real + p.imag * p.imag);
      } else {
        y_ss += -1 / p.real;
      }
    });

    let maxVal = -Infinity;
    let peakTime = 0;
    let riseTime10 = -1;
    let riseTime90 = -1;
    let settlingTime = 0;

    for (let i = 0; i < steps; i++) {
      const t = i * dt;
      let y = 0;
      poles.forEach(p => {
        if (p.isPair) {
          const den = p.real * p.real + p.imag * p.imag;
          const term_t = (Math.exp(p.real * t) * (p.real * Math.cos(p.imag * t) + p.imag * Math.sin(p.imag * t)));
          const term_0 = p.real;
          y += 2 * (term_t - term_0) / den;
        } else {
          y += (Math.exp(p.real * t) - 1) / p.real;
        }
      });
      y_values.push(y);

      if (y > maxVal) {
        maxVal = y;
        peakTime = t;
      }

      // Rise time detection (10% to 90%)
      if (riseTime10 === -1 && Math.abs(y) >= Math.abs(y_ss * 0.1)) riseTime10 = t;
      if (riseTime90 === -1 && Math.abs(y) >= Math.abs(y_ss * 0.9)) riseTime90 = t;

      // Settling time detection (2% corridor)
      if (Math.abs(y - y_ss) > Math.abs(y_ss * 0.02)) {
        settlingTime = t;
      }
    }

    const overshoot = y_ss !== 0 ? Math.max(0, (maxVal - y_ss) / Math.abs(y_ss)) * 100 : 0;

    return {
      unstable: false,
      steadyState: y_ss.toFixed(3),
      settlingTime: settlingTime.toFixed(2) + "s",
      peakTime: peakTime.toFixed(2) + "s",
      riseTime: riseTime90 !== -1 && riseTime10 !== -1 ? (riseTime90 - riseTime10).toFixed(2) + "s" : "N/A",
      overshoot: overshoot.toFixed(1) + "%",
      dampingRatio: poles.some(p => p.isPair) ? "Underdamped" : "Overdamped"
    };
  }, [poles]);

  if (!metrics) return null;

  if (metrics.unstable) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-400/80 bg-red-500/5 rounded-2xl border border-red-500/10 p-6 text-center">
        <Zap className="w-8 h-8 mb-4 animate-pulse" />
        <h4 className="text-sm font-bold uppercase tracking-widest mb-2">System Unstable</h4>
        <p className="text-xs font-medium max-w-[240px]">Transient response metrics are undefined for unstable systems as outputs diverge to infinity.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <MetricCard 
        icon={<Target className="text-emerald-400" />}
        label="Steady State" 
        value={metrics.steadyState || '0'} 
        desc="Final settled value"
      />
      <MetricCard 
        icon={<Timer className="text-amber-400" />}
        label="Settling Time" 
        value={metrics.settlingTime || '0'} 
        desc="2% error corridor"
      />
      <MetricCard 
        icon={<ArrowUpCircle className="text-cyan-400" />}
        label="Rise Time" 
        value={metrics.riseTime || '0'} 
        desc="10% to 90% transition"
      />
      <MetricCard 
        icon={<Zap className="text-pink-400" />}
        label="Overshoot" 
        value={metrics.overshoot || '0'} 
        desc="Max peak percentage"
      />
      <div className="col-span-2 p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Damping Regime</span>
        <span className="text-xs font-bold text-slate-300">{metrics.dampingRatio}</span>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, desc }: { icon: React.ReactNode, label: string, value: string, desc: string }) => (
  <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
    <div className="flex items-center gap-2 mb-3">
      {icon}
      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
    <div className="text-xl font-mono font-bold text-slate-100 mb-1">{value}</div>
    <div className="text-[9px] text-slate-600 font-medium uppercase tracking-tighter">{desc}</div>
  </div>
);

export default SystemCharacteristics;
