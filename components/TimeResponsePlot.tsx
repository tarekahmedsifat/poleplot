
import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { Pole } from '../types';

interface TimeResponsePlotProps {
  poles: Pole[];
  type?: 'impulse' | 'step';
}

const TimeResponsePlot: React.FC<TimeResponsePlotProps> = ({ poles, type = 'impulse' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const width = 300;
  const height = 300;
  const margin = 45;

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Data generation
    const tMax = 10;
    const pointsCount = 300;
    const data: [number, number][] = [];

    for (let i = 0; i <= pointsCount; i++) {
      const t = (tMax * i) / pointsCount;
      let y = 0;
      
      poles.forEach(p => {
        if (type === 'impulse') {
          if (p.isPair) {
            y += 2 * Math.exp(p.real * t) * Math.cos(p.imag * t);
          } else {
            y += Math.exp(p.real * t);
          }
        } else {
          if (p.isPair) {
            const den = p.real * p.real + p.imag * p.imag;
            if (den < 1e-9) {
               y += 2 * t;
            } else {
               const term_t = (Math.exp(p.real * t) * (p.real * Math.cos(p.imag * t) + p.imag * Math.sin(p.imag * t)));
               const term_0 = p.real;
               y += 2 * (term_t - term_0) / den;
            }
          } else {
            if (Math.abs(p.real) < 1e-9) {
              y += t;
            } else {
              y += (Math.exp(p.real * t) - 1) / p.real;
            }
          }
        }
      });
      data.push([t, y]);
    }

    const xScale = d3.scaleLinear().domain([0, tMax]).range([margin, width - margin]);
    const yValues = data.map(d => d[1]);
    const actualYMin = Math.min(...yValues);
    const actualYMax = Math.max(...yValues);
    const yMin = Math.max(Math.min(actualYMin - 0.5, -1), -20);
    const yMax = Math.min(Math.max(actualYMax + 0.5, 1), 20);
    const yScale = d3.scaleLinear().domain([yMin, yMax]).range([height - margin, margin]);

    // Grid lines
    svg.append("g")
      .attr("class", "grid text-slate-800 opacity-20")
      .call(d3.axisBottom(xScale).ticks(5).tickSize(-height + 2 * margin).tickFormat(() => ""))
      .attr("transform", `translate(0, ${height - margin})`)
      .style("stroke-dasharray", "2,2");

    const xAxisYPos = Math.min(Math.max(yScale(0), margin), height - margin);
    svg.append("g")
      .attr("transform", `translate(0, ${xAxisYPos})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .attr("class", "text-slate-600 text-[9px] font-bold")
      .select(".domain").attr("stroke", "#334155");

    svg.append("g")
      .attr("transform", `translate(${margin}, 0)`)
      .call(d3.axisLeft(yScale).ticks(5))
      .attr("class", "text-slate-600 text-[9px] font-bold")
      .select(".domain").attr("stroke", "#334155");

    const line = d3.line<[number, number]>()
      .x(d => xScale(d[0]))
      .y(d => yScale(Math.max(Math.min(d[1], 25), -25)))
      .curve(d3.curveMonotoneX);

    const isUnstable = poles.some(p => p.real > 0);
    const color = type === 'impulse' 
      ? (isUnstable ? "#f87171" : "#22d3ee") 
      : (isUnstable ? "#f87171" : "#fbbf24");

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 3)
      .attr("stroke-linejoin", "round")
      .attr("d", line);

    svg.append("text")
      .attr("x", width - 20)
      .attr("y", xAxisYPos - 8)
      .attr("fill", "#64748b")
      .attr("font-size", "11px")
      .attr("font-weight", "800")
      .attr("text-anchor", "end")
      .text("t");

    svg.append("text")
      .attr("x", margin + 8)
      .attr("y", margin - 15)
      .attr("fill", "#64748b")
      .attr("font-size", "11px")
      .attr("font-weight", "800")
      .text(type === 'impulse' ? "h(t)" : "g(t)");

  }, [poles, type]);

  return (
    <div className="w-full h-full relative flex items-center justify-center bg-slate-900/10">
      <svg 
        ref={svgRef} 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-full h-full max-h-full max-w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      />
    </div>
  );
};

export default TimeResponsePlot;
