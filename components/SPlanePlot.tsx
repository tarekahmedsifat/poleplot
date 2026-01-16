
import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { Pole } from '../types';

interface SPlanePlotProps {
  poles: Pole[];
  onPoleUpdate: (id: string, updates: Partial<Pole>) => void;
}

const SPlanePlot: React.FC<SPlanePlotProps> = ({ poles, onPoleUpdate }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const width = 350;
  const height = 350;
  const margin = 40;

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const xScale = d3.scaleLinear().domain([-5, 5]).range([margin, width - margin]);
    const yScale = d3.scaleLinear().domain([-5, 5]).range([height - margin, margin]);

    // Grid lines
    svg.append("g")
      .attr("class", "grid text-slate-800 opacity-20")
      .call(d3.axisBottom(xScale).ticks(10).tickSize(-height + 2 * margin).tickFormat(() => ""))
      .attr("transform", `translate(0, ${height - margin})`)
      .style("stroke-dasharray", "2,2");

    svg.append("g")
      .attr("class", "grid text-slate-800 opacity-20")
      .call(d3.axisLeft(yScale).ticks(10).tickSize(-width + 2 * margin).tickFormat(() => ""))
      .attr("transform", `translate(${margin}, 0)`)
      .style("stroke-dasharray", "2,2");

    // Axes
    svg.append("line")
      .attr("x1", xScale(-5)).attr("y1", yScale(0))
      .attr("x2", xScale(5)).attr("y2", yScale(0))
      .attr("stroke", "#475569")
      .attr("stroke-width", 1.5);

    svg.append("line")
      .attr("x1", xScale(0)).attr("y1", yScale(-5))
      .attr("x2", xScale(0)).attr("y2", yScale(5))
      .attr("stroke", "#475569")
      .attr("stroke-width", 1.5);

    // Labels
    svg.append("text")
      .attr("x", xScale(4.2))
      .attr("y", yScale(0.4))
      .attr("fill", "#64748b")
      .attr("font-size", "11px")
      .attr("font-weight", "800")
      .attr("letter-spacing", "0.05em")
      .text("σ (Real)");

    svg.append("text")
      .attr("x", xScale(0.2))
      .attr("y", yScale(4.8))
      .attr("fill", "#64748b")
      .attr("font-size", "11px")
      .attr("font-weight", "800")
      .attr("letter-spacing", "0.05em")
      .text("jω (Imag)");

    // Tooltip area
    const tooltip = d3.select("body").append("div")
      .attr("class", "absolute hidden bg-slate-800 text-white text-[10px] px-2 py-1 rounded border border-slate-700 pointer-events-none z-[100] shadow-lg");

    // Poles
    const poleGroup = svg.append("g");

    poles.forEach(p => {
      const color = p.real > 0 ? "#f87171" : "#818cf8";
      
      const drawPoleIcon = (x: number, y: number, isConjugate: boolean) => {
        const g = poleGroup.append("g")
          .attr("cursor", isConjugate ? "default" : "move")
          .style("opacity", isConjugate ? 0.6 : 1);

        const size = 7;
        g.append("line")
          .attr("x1", x - size).attr("y1", y - size)
          .attr("x2", x + size).attr("y2", y + size)
          .attr("stroke", color)
          .attr("stroke-width", 3.5);
        g.append("line")
          .attr("x1", x - size).attr("y1", y + size)
          .attr("x2", x + size).attr("y2", y - size)
          .attr("stroke", color)
          .attr("stroke-width", 3.5);

        // Invisible hit area for easier dragging
        const hitArea = g.append("circle")
          .attr("cx", x)
          .attr("cy", y)
          .attr("r", 20)
          .attr("fill", "transparent");

        if (!isConjugate) {
          hitArea.call(d3.drag<SVGCircleElement, unknown>()
            .on("start", function() {
              d3.select(this.parentNode as any).selectAll("line").attr("stroke-width", 5);
              tooltip.classed("hidden", false);
            })
            .on("drag", (event) => {
              const newReal = parseFloat(xScale.invert(event.x).toFixed(1));
              const newImag = parseFloat(yScale.invert(event.y).toFixed(1));
              
              const clampedReal = Math.max(-5, Math.min(5, newReal));
              const clampedImag = Math.max(-5, Math.min(5, newImag));
              
              tooltip.style("left", (event.sourceEvent.pageX + 10) + "px")
                     .style("top", (event.sourceEvent.pageY - 20) + "px")
                     .text(`${clampedReal}${clampedImag >= 0 ? '+' : ''}${clampedImag}j`);

              onPoleUpdate(p.id, { 
                real: clampedReal, 
                imag: p.isPair ? clampedImag : 0 
              });
            })
            .on("end", function() {
              d3.select(this.parentNode as any).selectAll("line").attr("stroke-width", 3.5);
              tooltip.classed("hidden", true);
            }) as any
          );
        }
      };

      drawPoleIcon(xScale(p.real), yScale(p.imag), false);
      if (p.isPair && p.imag !== 0) {
        drawPoleIcon(xScale(p.real), yScale(-p.imag), true);
      }
    });

    return () => {
      tooltip.remove();
    };

  }, [poles, onPoleUpdate]);

  return (
    <div className="w-full h-full relative flex items-center justify-center bg-slate-900/10">
      <svg 
        ref={svgRef} 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-full h-full max-h-full max-w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      />
      <div className="absolute top-2 left-4 text-[9px] text-slate-600 uppercase font-black tracking-widest pointer-events-none">
        Active S-Plane
      </div>
    </div>
  );
};

export default SPlanePlot;
