import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ForensicGraphData, GraphNode, GraphEdge } from '../../types';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  Download, 
  Filter, 
  Layers, 
  ShieldAlert, 
  Info,
  X,
  ExternalLink,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RiskBadge } from '../common/RiskBadge';
import { AddToCaseModal } from '../common/AddToCaseModal';

interface ForensicGraphProps {
  data: ForensicGraphData;
  height?: number | string;
  onNodeSelect?: (node: GraphNode) => void;
}

interface SimulationNode extends d3.SimulationNodeDatum, GraphNode {
  x?: number;
  y?: number;
}

interface SimulationLink extends d3.SimulationLinkDatum<SimulationNode> {
  source: SimulationNode | string;
  target: SimulationNode | string;
  label?: string;
  type: string;
  amountSats?: number;
}

export const ForensicGraph: React.FC<ForensicGraphProps> = ({
  data,
  height = '600px',
  onNodeSelect
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [showAddToCase, setShowAddToCase] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    if (!svgRef.current || !data || !data.nodes || data.nodes.length === 0) return;

    const width = containerRef.current ? containerRef.current.clientWidth : 800;
    const graphHeight = typeof height === 'number' ? height : 600;

    // Filter nodes if type selected
    const filteredNodes: SimulationNode[] = data.nodes
      .filter(n => filterType === 'all' || n.type === filterType)
      .map(d => ({ ...d }));

    const nodeIds = new Set(filteredNodes.map(n => n.id));

    const filteredEdges: SimulationLink[] = data.edges
      .filter(e => nodeIds.has(e.source) && nodeIds.has(e.target))
      .map(d => ({ ...d }));

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Container group with zoom behavior
    const g = svg.append('g').attr('class', 'graph-container');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', event => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Arrow markers for directed edges
    const defs = svg.append('defs');

    // Output arrow (cyan)
    defs.append('marker')
      .attr('id', 'arrow-output')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#06b6d4');

    // Input arrow (purple)
    defs.append('marker')
      .attr('id', 'arrow-input')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#a855f7');

    // Change arrow (amber)
    defs.append('marker')
      .attr('id', 'arrow-change')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#f59e0b');

    // Force simulation
    const simulation = d3.forceSimulation<SimulationNode>(filteredNodes)
      .force('link', d3.forceLink<SimulationNode, SimulationLink>(filteredEdges).id(d => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-380))
      .force('center', d3.forceCenter(width / 2, graphHeight / 2))
      .force('collision', d3.forceCollide().radius(35));

    // Draw Links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(filteredEdges)
      .enter()
      .append('line')
      .attr('stroke', d => {
        if (d.type === 'change') return '#f59e0b';
        if (d.type === 'co_spend') return '#10b981';
        if (d.type === 'input') return '#a855f7';
        return '#06b6d4';
      })
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', d => (d.amountSats ? Math.max(1.5, Math.min(4, d.amountSats / 1e8)) : 1.5))
      .attr('stroke-dasharray', d => (d.type === 'co_spend' || d.type === 'change' ? '4,4' : 'none'))
      .attr('marker-end', d => {
        if (d.type === 'change') return 'url(#arrow-change)';
        if (d.type === 'input') return 'url(#arrow-input)';
        return 'url(#arrow-output)';
      });

    // Draw Link Labels (Amount)
    const linkText = g.append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(filteredEdges)
      .enter()
      .append('text')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('fill', '#94a3b8')
      .attr('text-anchor', 'middle')
      .text(d => d.label || '');

    // Drag handlers
    const drag = (sim: d3.Simulation<SimulationNode, undefined>) => {
      function dragstarted(event: any, d: SimulationNode) {
        if (!event.active) sim.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      }
      function dragged(event: any, d: SimulationNode) {
        d.fx = event.x;
        d.fy = event.y;
      }
      function dragended(event: any, d: SimulationNode) {
        if (!event.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }
      return d3.drag<SVGGElement, SimulationNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended);
    };

    // Draw Nodes
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(filteredNodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .call(drag(simulation));

    // Outer glow for highlighted/root nodes
    node.filter(d => !!d.isHighlighted)
      .append('circle')
      .attr('r', 22)
      .attr('fill', 'none')
      .attr('stroke', '#06b6d4')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.8)
      .attr('class', 'animate-pulse');

    // Node Circle Body
    node.append('circle')
      .attr('r', d => (d.type === 'cluster' || d.type === 'entity' ? 18 : d.isHighlighted ? 16 : 14))
      .attr('fill', d => {
        if (d.riskScore && d.riskScore >= 80) return '#881337'; // Critical Rose
        if (d.type === 'transaction') return '#581c87'; // Tx Purple
        if (d.type === 'cluster') return '#064e3b'; // Cluster Emerald
        if (d.type === 'entity') return '#78350f'; // Entity Amber
        return '#0e7490'; // Address Cyan
      })
      .attr('stroke', d => {
        if (d.riskScore && d.riskScore >= 80) return '#f43f5e';
        if (d.type === 'transaction') return '#c084fc';
        if (d.type === 'cluster') return '#34d399';
        if (d.type === 'entity') return '#fbbf24';
        return '#38bdf8';
      })
      .attr('stroke-width', 2)
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
        if (onNodeSelect) onNodeSelect(d);
      });

    // Node Icon / Text Letter
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '4px')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'sans-serif')
      .attr('fill', '#ffffff')
      .text(d => {
        if (d.type === 'transaction') return 'TX';
        if (d.type === 'cluster') return 'CL';
        if (d.type === 'entity') return 'EN';
        return '₿';
      });

    // Node Labels below
    node.append('text')
      .attr('dy', 26)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('fill', '#cbd5e1')
      .text(d => d.entityName || d.label);

    // Simulation Tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as SimulationNode).x || 0)
        .attr('y1', d => (d.source as SimulationNode).y || 0)
        .attr('x2', d => (d.target as SimulationNode).x || 0)
        .attr('y2', d => (d.target as SimulationNode).y || 0);

      linkText
        .attr('x', d => (((d.source as SimulationNode).x || 0) + ((d.target as SimulationNode).x || 0)) / 2)
        .attr('y', d => (((d.source as SimulationNode).y || 0) + ((d.target as SimulationNode).y || 0)) / 2 - 4);

      node.attr('transform', d => `translate(${d.x || 0},${d.y || 0})`);
    });

    // Reset zoom helper
    (svgRef.current as any).__resetZoom = () => {
      svg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    };

    return () => {
      simulation.stop();
    };
  }, [data, filterType, height]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, factor);
  };

  const handleReset = () => {
    if (svgRef.current && (svgRef.current as any).__resetZoom) {
      (svgRef.current as any).__resetZoom();
    }
  };

  return (
    <div
      ref={containerRef}
      id="forensic-graph-container"
      className="relative w-full rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl flex"
      style={{ height }}
    >
      {/* Controls Overlay Bar */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 rounded-lg p-1.5 backdrop-blur-md shadow-lg">
        <button
          id="graph-zoom-in-btn"
          onClick={() => handleZoom(1.3)}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          id="graph-zoom-out-btn"
          onClick={() => handleZoom(0.7)}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          id="graph-reset-view-btn"
          onClick={handleReset}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition"
          title="Reset Viewport"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-4 bg-slate-700 mx-1" />

        {/* Filter Type */}
        <select
          id="graph-filter-select"
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All Nodes ({data.nodes.length})</option>
          <option value="address">Addresses Only</option>
          <option value="transaction">Transactions Only</option>
          <option value="cluster">Clusters Only</option>
        </select>
      </div>

      {/* Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-20 hidden md:flex items-center gap-4 px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-lg text-[11px] font-mono backdrop-blur-md text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
          <span>Address</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          <span>Transaction</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span>Cluster</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span>Change Remainder</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span>Critical Risk</span>
        </div>
      </div>

      {/* Main SVG Graph Canvas */}
      <svg
        ref={svgRef}
        id="forensic-graph-svg"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Selected Node Inspector Drawer */}
      {selectedNode && (
        <div
          id="graph-node-inspector-drawer"
          className="w-80 bg-slate-900 border-l border-slate-800 p-5 flex flex-col justify-between overflow-y-auto z-30 shadow-2xl animate-in slide-in-from-right"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                  {selectedNode.type} INSPECTOR
                </span>
                <h4 className="text-sm font-bold text-slate-100 mt-0.5 truncate max-w-[200px]">
                  {selectedNode.label}
                </h4>
              </div>
              <button
                id="close-node-drawer-btn"
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedNode.riskScore !== undefined && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                <span className="text-xs text-slate-400">Risk Assessment</span>
                <RiskBadge score={selectedNode.riskScore} level={selectedNode.riskLevel} />
              </div>
            )}

            {selectedNode.entityName && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">KNOWN ATTRIBUTION</span>
                <p className="text-xs font-semibold text-cyan-300">{selectedNode.entityName}</p>
                {selectedNode.category && (
                  <span className="text-[10px] px-2 py-0.5 mt-1 inline-block rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                    {selectedNode.category}
                  </span>
                )}
              </div>
            )}

            {selectedNode.balanceSats !== undefined && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">ON-CHAIN BALANCE / VALUE</span>
                <p className="text-sm font-mono font-bold text-slate-100">
                  {(selectedNode.balanceSats / 1e8).toFixed(8)} BTC
                </p>
              </div>
            )}

            {selectedNode.clusterId && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">H1 CLUSTER ID</span>
                <p className="text-xs font-mono text-emerald-400">{selectedNode.clusterId}</p>
              </div>
            )}

            <div>
              <span className="text-[10px] font-mono text-slate-500 block mb-1">FULL IDENTIFIER</span>
              <p className="text-xs font-mono text-slate-300 bg-slate-950 p-2.5 rounded border border-slate-800 break-all select-all">
                {selectedNode.id.replace('tx_', '')}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <button
              id="node-deep-investigate-btn"
              onClick={() => {
                if (selectedNode.type === 'address') {
                  navigate(`/investigate/address?q=${encodeURIComponent(selectedNode.id)}`);
                } else if (selectedNode.type === 'transaction') {
                  navigate(`/investigate/transaction?q=${encodeURIComponent(selectedNode.id.replace('tx_', ''))}`);
                } else if (selectedNode.type === 'cluster') {
                  navigate(`/forensics/clusters?q=${encodeURIComponent(selectedNode.id)}`);
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-semibold rounded-lg transition shadow"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Deep Forensic Inspection</span>
            </button>

            <button
              id="node-pin-to-case-btn"
              onClick={() => setShowAddToCase(true)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pin Artifact to Case</span>
            </button>
          </div>
        </div>
      )}

      {selectedNode && (
        <AddToCaseModal
          isOpen={showAddToCase}
          onClose={() => setShowAddToCase(false)}
          targetType={selectedNode.type === 'transaction' ? 'transaction' : selectedNode.type === 'cluster' ? 'cluster' : 'address'}
          targetValue={selectedNode.id.replace('tx_', '')}
          targetTitle={selectedNode.entityName || selectedNode.label}
        />
      )}
    </div>
  );
};
