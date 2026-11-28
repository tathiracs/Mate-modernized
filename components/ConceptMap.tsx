
import { Info, Network, RefreshCw, Sparkles, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { generateConceptMap } from '../services/geminiService';
import { ConceptMapData, ConceptNode } from '../types';
import { Button } from './Button';

interface Props {
    content: string;
    title: string;
    onClose: () => void;
}

export const ConceptMap: React.FC<Props> = ({ content, title, onClose }) => {
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<ConceptMapData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadGraph();
    }, [content]);

    const loadGraph = async () => {
        setLoading(true);
        setError(null);
        try {
            const mapData = await generateConceptMap(content, title);
            if (!mapData.nodes?.length) throw new Error('No concepts were generated. Please try again.');
            setData(mapData);
        } catch (err) { setError(err instanceof Error ? err.message : 'Failed to generate concept map.'); }
        finally { setLoading(false); }
    };

    // Simple Force-Directed-ish layout calculation for display
    const getLayout = (nodes: any[]) => {
        const core = nodes.find(n => n.type === 'core') || nodes[0];
        const related = nodes.filter(n => n.type === 'related');
        const external = nodes.filter(n => n.type === 'external');

        // Position Core Center
        const positions: Record<string, { x: number, y: number }> = {};
        positions[core.id] = { x: 400, y: 300 }; // Center of 800x600 svg

        // Position Related in inner circle
        related.forEach((node, i) => {
            const angle = (i / related.length) * 2 * Math.PI;
            positions[node.id] = {
                x: 400 + Math.cos(angle) * 180,
                y: 300 + Math.sin(angle) * 180
            };
        });

        // Position External in outer circle
        external.forEach((node, i) => {
            const angle = (i / external.length) * 2 * Math.PI + 0.5; // Offset angle
            positions[node.id] = {
                x: 400 + Math.cos(angle) * 280,
                y: 300 + Math.sin(angle) * 280
            };
        });

        return positions;
    };

    if (loading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-black/90 backdrop-blur-md">
                <div className="flex flex-col items-center animate-pulse">
                    <Network className="w-16 h-16 text-[#0052FF] animate-bounce mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Connecting Concepts...</h2>
                    <p className="text-gray-500">AI is building your knowledge graph</p>
                </div>
            </div>
        );
    }

    if (error) return <div role="alert" className="fixed inset-0 z-50 bg-white dark:bg-[#050505] flex items-center justify-center"><div className="text-center space-y-4"><p>{error}</p><Button onClick={loadGraph}>Retry</Button><Button variant="ghost" onClick={onClose}>Close</Button></div></div>;
    if (!data) return null;

    const layout = getLayout(data.nodes);

    return (
        <div className="fixed inset-0 z-50 bg-white/95 dark:bg-[#050505]/95 backdrop-blur-xl flex flex-col animate-fade-in">
            {/* Header */}
            <div className="h-16 border-b border-gray-200 dark:border-white/10 flex items-center justify-between px-6 bg-white dark:bg-[#050505]">
                <div className="flex items-center gap-2">
                    <div className="bg-[#0052FF]/10 p-2 rounded-lg text-[#0052FF]">
                        <Network size={20} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Concept Connector</h2>
                        <p className="text-xs text-gray-500">Visualizing relationships in "{title}"</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={loadGraph}>
                        <RefreshCw size={16} className="mr-2" /> Regenerate
                    </Button>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex relative overflow-hidden">
                {/* Graph Area */}
                <div className="flex-1 bg-gray-50 dark:bg-[#080808] relative overflow-hidden cursor-move" ref={containerRef}>
                    <svg width="100%" height="100%" viewBox="0 0 800 600" className="w-full h-full">
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                                <polygon points="0 0, 10 3.5, 0 7" fill="#6B7280" className="dark:fill-gray-500" />
                            </marker>
                        </defs>

                        {/* Edges */}
                        {data.edges.map((edge, i) => {
                            const start = layout[edge.source];
                            const end = layout[edge.target];
                            if (!start || !end) return null;

                            return (
                                <g key={i}>
                                    <line
                                        x1={start.x} y1={start.y}
                                        x2={end.x} y2={end.y}
                                        stroke="currentColor"
                                        className="text-gray-300 dark:text-white/10"
                                        strokeWidth="2"
                                        markerEnd="url(#arrowhead)"
                                    />
                                    <text
                                        x={(start.x + end.x) / 2}
                                        y={(start.y + end.y) / 2 - 5}
                                        textAnchor="middle"
                                        className="fill-gray-400 text-[10px] bg-white dark:bg-black"
                                    >
                                        {edge.label}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Nodes */}
                        {data.nodes.map((node) => {
                            const pos = layout[node.id];
                            if (!pos) return null;
                            const isSelected = selectedNode?.id === node.id;

                            let circleColor = "fill-gray-200 dark:fill-gray-800 stroke-gray-300 dark:stroke-gray-700";
                            let textColor = "fill-gray-900 dark:fill-white";
                            let radius = 40;

                            if (node.type === 'core') {
                                circleColor = "fill-[#0052FF] stroke-[#0040CC]";
                                textColor = "fill-white";
                                radius = 60;
                            } else if (node.type === 'external') {
                                circleColor = "fill-transparent stroke-[#FF8A00] stroke-2";
                                textColor = "fill-gray-700 dark:fill-gray-300";
                                radius = 35;
                            } else if (node.type === 'related') {
                                circleColor = "fill-[#00FF85]/20 stroke-[#00FF85]";
                                textColor = "fill-gray-900 dark:fill-white";
                            }

                            if (isSelected) {
                                circleColor += " filter drop-shadow(0 0 8px rgba(0,82,255,0.5))";
                            }

                            return (
                                <g
                                    key={node.id}
                                    className="cursor-pointer transition-all duration-300"
                                    onClick={() => setSelectedNode(node)}
                                    onMouseEnter={() => setSelectedNode(node)}
                                >
                                    <circle
                                        cx={pos.x} cy={pos.y} r={radius}
                                        className={`${circleColor} transition-all duration-300`}
                                    />
                                    {node.type === 'external' && (
                                        <circle cx={pos.x} cy={pos.y} r={radius + 5} className="fill-none stroke-[#FF8A00] stroke-dashed opacity-50 animate-spin-slow" strokeDasharray="4 4" />
                                    )}

                                    <foreignObject x={pos.x - radius} y={pos.y - radius} width={radius * 2} height={radius * 2}>
                                        <div className="w-full h-full flex items-center justify-center text-center px-1">
                                            <p className={`text-xs font-bold leading-tight ${node.type === 'core' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                                                {node.label}
                                            </p>
                                        </div>
                                    </foreignObject>
                                </g>
                            );
                        })}
                    </svg>

                    {/* Legend */}
                    <div className="absolute bottom-6 left-6 bg-white/80 dark:bg-black/80 backdrop-blur-md p-3 rounded-xl border border-gray-200 dark:border-white/10 text-xs space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-[#0052FF]"></div>
                            <span className="text-gray-600 dark:text-gray-300">Core Topic</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-[#00FF85]/20 border border-[#00FF85]"></div>
                            <span className="text-gray-600 dark:text-gray-300">Found in Notes</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full border border-[#FF8A00] border-dashed"></div>
                            <span className="text-gray-600 dark:text-gray-300">External Concept</span>
                        </div>
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="w-80 border-l border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] p-6 overflow-y-auto">
                    {selectedNode ? (
                        <div className="animate-fade-in">
                            <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-wide
                            ${selectedNode.type === 'core' ? 'bg-[#0052FF]/10 text-[#0052FF]' :
                                    selectedNode.type === 'external' ? 'bg-[#FF8A00]/10 text-[#FF8A00]' :
                                        'bg-[#00FF85]/10 text-[#00CC6A] dark:text-[#00FF85]'}`}>
                                {selectedNode.type} Concept
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{selectedNode.label}</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                                {selectedNode.description || "No description available."}
                            </p>

                            {selectedNode.type === 'external' && (
                                <div className="bg-[#FF8A00]/5 border border-[#FF8A00]/20 rounded-xl p-4">
                                    <div className="flex items-start gap-3">
                                        <Sparkles size={18} className="text-[#FF8A00] mt-1 shrink-0" />
                                        <div>
                                            <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">Broaden your view</h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                This concept isn't in your notes, but studying it will help you master {title}.
                                            </p>
                                            <Button variant="outline" size="sm" className="mt-3 w-full border-[#FF8A00] text-[#FF8A00] hover:bg-[#FF8A00]/10">
                                                Find Notes on {selectedNode.label}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {selectedNode.type === 'core' && (
                                <div className="bg-[#0052FF]/5 border border-[#0052FF]/20 rounded-xl p-4">
                                    <h4 className="font-bold text-[#0052FF] text-sm mb-2">Mastery Check</h4>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">You have 12 other materials saved related to this core topic.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                            <Info size={48} className="mb-4 opacity-20" />
                            <p>Click on a node to see connection details and AI insights.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
