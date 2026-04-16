/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'motion/react';
import { 
  Save, 
  RotateCcw, 
  Trash2, 
  MousePointer2, 
  Type, 
  Minus, 
  Circle as CircleIcon, 
  Undo2, 
  Redo2,
  Eraser,
  XCircle,
  RotateCw,
  ArrowRight,
  Square,
  Circle as LucideCircle,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Hand,
  Search
} from 'lucide-react';
import { toPng } from 'html-to-image';

// --- Types ---

interface MarkerData {
  id: string;
  type: 'player' | 'ball' | 'dot' | 'equipment' | 'illustration';
  equipmentType?: 'goal' | 'ladder' | 'cone' | 'disc' | 'pole' | 'mannequin' | 'hoop';
  illustrationType?: 'line' | 'dotted-line' | 'arrow' | 'dotted-arrow' | 'rect' | 'circle' | 'text';
  color: string;
  team?: 'home' | 'away';
  label?: string;
  x: number;
  y: number;
  rotation: number;
  width?: number;
  height?: number;
}

// --- Constants ---

const HOME_COLOR = '#ef4444';
const AWAY_COLOR = '#3b82f6';

const MARKER_COLORS = [
  HOME_COLOR,
  AWAY_COLOR,
  '#FFFF00', // Yellow
  '#8A2BE2', // Purple
  '#00FF00', // Lime
  '#FFFFFF', // White
  '#333333', // Dark Gray
];

const DOT_COLORS = [
  '#FFD700', // Gold
  '#FF0000', // Red
  '#00008B', // Dark Blue
  '#000000', // Black
];

const TEAM_COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#f97316', // Orange
  '#a855f7', // Purple
  '#ffffff', // White
  '#000000', // Black
];

// --- Components ---

const Pitch = ({ 
  children, 
  pitchRef, 
  regulationRef, // Add this
  zoom, 
  pan, 
  isPanMode, 
  onPan 
}: { 
  children: React.ReactNode; 
  pitchRef: React.RefObject<HTMLDivElement | null>;
  regulationRef: React.RefObject<HTMLDivElement | null>; // Add this
  zoom: number;
  pan: { x: number; y: number };
  isPanMode: boolean;
  onPan?: (x: number, y: number) => void;
}) => {
  return (
    <div 
      className="relative w-full aspect-[1.4/1] bg-[var(--accent-color)] overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.4)] border-4 border-[var(--pitch-line)] rounded-lg cursor-default"
    >
      <motion.div 
        ref={pitchRef}
        animate={{ 
          scale: zoom,
          x: pan.x,
          y: pan.y
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 150 }}
        drag={isPanMode}
        dragMomentum={false}
        onDrag={(_, info) => {
          if (onPan) onPan(pan.x + info.delta.x, pan.y + info.delta.y);
        }}
        className={`relative w-full h-full ${isPanMode ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ transformOrigin: 'center center' }}
      >
        {/* Pitch Lines (SVG) with outside area */}
        <svg 
          viewBox="-100 -71.5 1200 857" 
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Subtle Lawn Pattern */}
          <defs>
            <pattern id="lawn" x="0" y="0" width="100" height="714" patternUnits="userSpaceOnUse">
              <rect width="50" height="714" fill="white" fillOpacity="0.02" />
            </pattern>
          </defs>
          <rect x="-100" y="-71.5" width="1200" height="857" fill="url(#lawn)" />

          <g fill="none" stroke="var(--pitch-line)" strokeWidth="2">
            {/* Perimeter Boundary */}
            <rect x="-60" y="-45" width="1120" height="804" strokeOpacity="0.15" strokeDasharray="10 10" />

            {/* Technical Areas */}
            <rect x="350" y="-30" width="100" height="25" strokeOpacity="0.4" strokeDasharray="4 4" />
            <rect x="550" y="-30" width="100" height="25" strokeOpacity="0.4" strokeDasharray="4 4" />

            {/* Main Pitch Boundary */}
            <rect x="0" y="0" width="1000" height="714" strokeWidth="3" />

            {/* Halfway Line */}
            <line x1="500" y1="0" x2="500" y2="714" />
            
            {/* Center Circle */}
            <circle cx="500" cy="357" r="91.5" />
            <circle cx="500" cy="357" r="2" fill="var(--pitch-line)" />
            
            {/* Penalty Area Left (18-yard box) */}
            <rect x="0" y="157" width="165" height="400" />
            {/* Goal Area Left (6-yard box) */}
            <rect x="0" y="265" width="55" height="184" />
            {/* Penalty Spot Left */}
            <circle cx="110" cy="357" r="2" fill="var(--pitch-line)" />
            {/* Penalty Arc Left (The D) */}
            <path d="M 165,285 A 91.5,91.5 0 0,1 165,429" />
            
            {/* Penalty Area Right (18-yard box) */}
            <rect x="835" y="157" width="165" height="400" />
            {/* Goal Area Right (6-yard box) */}
            <rect x="945" y="265" width="55" height="184" />
            {/* Penalty Spot Right */}
            <circle cx="890" cy="357" r="2" fill="var(--pitch-line)" />
            {/* Penalty Arc Right (The D) */}
            <path d="M 835,285 A 91.5,91.5 0 0,0 835,429" />

            {/* Corner Arcs */}
            <path d="M 0,15 A 15,15 0 0,0 15,0" />
            <path d="M 985,0 A 15,15 0 0,0 1000,15" />
            <path d="M 1000,699 A 15,15 0 0,0 985,714" />
            <path d="M 15,714 A 15,15 0 0,0 0,699" />
          </g>
        </svg>

        {/* Regulation Pitch Layer (for children) */}
        <div 
          ref={regulationRef}
          className="absolute"
          style={{ 
            left: '8.333%', 
            top: '8.343%', 
            width: '83.333%', 
            height: '83.313%' 
          }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
};

interface DraggableMarkerProps {
  marker: MarkerData;
  isSelected: boolean;
  isPanMode: boolean; // Add this
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, updates: Partial<MarkerData>) => void;
  onRemove: (id: string) => void;
  onDuplicate: (marker: MarkerData) => void;
  key?: React.Key;
}

const DraggableMarker = ({ 
  marker, 
  isSelected,
  isPanMode, // Add this
  onSelect,
  onUpdate, 
  onRemove,
  onDuplicate
}: DraggableMarkerProps) => {
  const [isTransforming, setIsTransforming] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Use MotionValues for high-performance dragging
  const x = useMotionValue(marker.x);
  const y = useMotionValue(marker.y);

  // Sync MotionValues when marker state changes
  useEffect(() => {
    x.set(marker.x);
    y.set(marker.y);
  }, [marker.x, marker.y, x, y]);

  const handleRotate = (angle: number) => {
    onUpdate(marker.id, { rotation: (angle + 360) % 360 });
  };

  const calculateRotation = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
    handleRotate(angle + 90);
  };

  const getDimensions = () => {
    const w = marker.width || (marker.type === 'player' ? 48 : (marker.type === 'ball' ? 24 : (marker.equipmentType === 'goal' ? 96 : 40)));
    const h = marker.height || (marker.type === 'player' ? 48 : (marker.type === 'ball' ? 24 : (marker.equipmentType === 'goal' ? 48 : 40)));
    return { w, h };
  };

  const { w, h } = getDimensions();

  const renderEquipment = () => {
    const commonStyle = {
      width: w,
      height: h,
      marginLeft: -w / 2,
      marginTop: -h / 2
    };

    switch (marker.equipmentType) {
      case 'goal':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: h }}
            className="border-2 border-white/80 relative flex items-center justify-center bg-white/5 backdrop-blur-[1px]"
          >
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-3 opacity-20">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="border-[0.5px] border-white" />
              ))}
            </div>
            <div className="w-full h-full border-b-4 border-white/40" />
            {/* Goal mouth indicator */}
            <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-white/60" />
          </div>
        );
      case 'ladder':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: h }}
            className="border-x-2 border-white/60 flex justify-between px-1 bg-white/5"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-px h-full bg-white/60" />
            ))}
          </div>
        );
      case 'cone':
        return (
          <div style={commonStyle} className="w-6 h-6 relative flex items-center justify-center">
            <div className="w-6 h-2 bg-white/40 rounded-full absolute bottom-0" />
            <div className="w-3 h-5 bg-white rounded-t-full" />
          </div>
        );
      case 'disc':
        return (
          <div style={commonStyle} className="w-6 h-3 bg-white rounded-full border border-black/10 shadow-sm" />
        );
      case 'pole':
        return (
          <div style={commonStyle} className="w-1 h-12 bg-white rounded-full shadow-md relative">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-1 bg-white/40 rounded-full" />
          </div>
        );
      case 'mannequin':
        return (
          <div style={commonStyle} className="w-6 h-12 border-2 border-white/80 rounded-t-xl flex flex-col items-center p-0.5 bg-white/5">
            <div className="w-3 h-3 rounded-full border border-white/80 mb-0.5" />
            <div className="w-full flex-1 border-t border-white/80" />
          </div>
        );
      case 'hoop':
        return (
          <div style={commonStyle} className="w-12 h-12 rounded-full border-2 border-white/80 bg-white/5" />
        );
      default:
        return null;
    }
  };

  const renderIllustration = () => {
    const color = marker.color;
    const w = marker.width || 100;
    const h = marker.height || 4;

    const commonStyle = {
      marginLeft: -w / 2,
      marginTop: -h / 2
    };

    switch (marker.illustrationType) {
      case 'line':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: h, backgroundColor: color }} 
            className="rounded-full opacity-60"
          />
        );
      case 'dotted-line':
        return (
          <div 
            style={{ 
              ...commonStyle,
              width: w, 
              height: h, 
              borderTop: `${h}px dotted ${color}`,
              background: 'transparent'
            }} 
            className="opacity-60"
          />
        );
      case 'arrow':
        return (
          <div style={{ ...commonStyle, width: w, height: h }} className="relative flex items-center opacity-60 pointer-events-none">
            <div style={{ backgroundColor: color }} className="flex-1 h-full rounded-full" />
            <div 
              style={{ 
                borderLeft: `${h * 3}px solid ${color}`,
                borderTop: `${h * 2}px solid transparent`,
                borderBottom: `${h * 2}px solid transparent`,
              }} 
              className="ml-[-2px]"
            />
          </div>
        );
      case 'dotted-arrow':
        return (
          <div style={{ ...commonStyle, width: w, height: h }} className="relative flex items-center opacity-60 pointer-events-none">
            <div 
              style={{ 
                borderTop: `${h}px dotted ${color}`,
                flex: 1,
                height: 0,
                background: 'transparent'
              }} 
            />
            <div 
              style={{ 
                borderLeft: `${h * 3}px solid ${color}`,
                borderTop: `${h * 2}px solid transparent`,
                borderBottom: `${h * 2}px solid transparent`,
              }} 
              className="ml-[-2px]"
            />
          </div>
        );
      case 'rect':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: marker.height || 60, backgroundColor: color }} 
            className="opacity-20 border-2 border-dashed border-white/20"
          />
        );
      case 'circle':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: w, backgroundColor: color }} 
            className="opacity-20 rounded-full border-2 border-dashed border-white/20"
          />
        );
      case 'text':
        return (
          <div 
            style={{ ...commonStyle, width: w, height: marker.height || 60 }}
            className="flex items-center justify-center"
          >
            <textarea
              value={marker.label || ''}
              onChange={(e) => onUpdate(marker.id, { label: e.target.value })}
              onMouseDown={(e) => e.stopPropagation()}
              placeholder="Type note..."
              className="w-full h-full bg-black/40 text-white text-[11px] p-2 rounded border border-white/20 resize-none focus:outline-none focus:border-white/40 placeholder:text-white/20"
              style={{ color: marker.color }}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      ref={containerRef}
      drag={!isPanMode && !isTransforming}
      dragMomentum={false}
      onDragEnd={() => {
        onUpdate(marker.id, { 
          x: x.get(), 
          y: y.get() 
        });
      }}
      onPointerDown={(e) => {
        if (!isPanMode) {
          e.stopPropagation();
          onSelect(marker.id);
        }
      }}
      onClick={(e) => {
        if (!isPanMode) {
          e.stopPropagation();
        }
      }}
      initial={false}
      animate={{ 
        rotate: marker.rotation 
      }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      style={{ 
        position: 'absolute',
        left: 0,
        top: 0,
        x,
        y,
        zIndex: isSelected ? 100 : (marker.type === 'ball' ? 20 : 10),
        transformOrigin: 'center center'
      }}
      className={`cursor-grab active:cursor-grabbing group ${isSelected ? 'z-[100]' : ''}`}
    >
      {/* Selection Box & Handles */}
      {isSelected && (
        <div 
          className="absolute pointer-events-none"
          style={{
            width: w + 24,
            height: h + 24,
            left: -(w + 24) / 2,
            top: -(h + 24) / 2,
            border: '2px solid #3b82f6',
            borderRadius: '8px',
          }}
        >
          {/* Resize Handle (Bottom Right) */}
          {(marker.type === 'player' || marker.type === 'illustration' || marker.equipmentType === 'goal' || marker.equipmentType === 'ladder') && (
            <div 
              className="absolute -bottom-4 -right-4 w-10 h-10 flex items-center justify-center pointer-events-auto cursor-nwse-resize group/resize"
              onPointerDown={(e) => {
                e.stopPropagation();
                setIsTransforming(true);
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                drag
                dragMomentum={false}
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                onDragStart={() => setIsTransforming(true)}
                onDragEnd={() => setIsTransforming(false)}
                onDrag={(_, info) => {
                  if (marker.type === 'player' || marker.illustrationType === 'circle') {
                    // Force uniform scaling for circular objects
                    const newSize = Math.max(24, w + info.delta.x);
                    onUpdate(marker.id, { width: newSize, height: newSize });
                  } else {
                    const newWidth = Math.max(20, w + info.delta.x);
                    const updates: Partial<MarkerData> = { width: newWidth };
                    if (marker.illustrationType === 'rect' || marker.illustrationType === 'text' || marker.equipmentType === 'goal' || marker.equipmentType === 'ladder') {
                      updates.height = Math.max(20, h + info.delta.y);
                    }
                    onUpdate(marker.id, updates);
                  }
                }}
                className="w-6 h-6 bg-white border-2 border-blue-500 rounded shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
              >
                <Maximize2 size={10} className="text-blue-500" />
              </motion.div>
            </div>
          )}
        </div>
      )}

      {marker.type === 'player' && (
        <div 
          style={{ 
            backgroundColor: marker.color,
            width: w,
            height: h,
            marginLeft: -w / 2,
            marginTop: -h / 2,
            fontSize: w > 40 ? '0.875rem' : '0.6rem'
          }}
          className={`rounded-full flex items-center justify-center text-white font-bold shadow-[0_4px_10px_rgba(0,0,0,0.3)] border-2 transition-colors relative ${isSelected ? 'border-blue-400 ring-4 ring-blue-500/20' : 'border-white/20'}`}
        >
          {marker.label}
        </div>
      )}
      {marker.type === 'dot' && (
        <div 
          className={`w-4 h-4 rounded-full shadow-md border ${isSelected ? 'border-blue-400 ring-4 ring-blue-500/20' : 'border-white/30'}`}
          style={{ 
            backgroundColor: marker.color,
            marginLeft: -8,
            marginTop: -8
          }}
        />
      )}
      {marker.type === 'ball' && (
        <div 
          className={`w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md border ${isSelected ? 'border-blue-400 ring-4 ring-blue-500/20' : 'border-black/20'}`}
          style={{
            marginLeft: -12,
            marginTop: -12
          }}
        >
          <div className="w-full h-full rounded-full border-[3px] border-black/10 flex items-center justify-center">
             <div className="w-1.5 h-1.5 bg-black rounded-full" />
          </div>
        </div>
      )}
      {marker.type === 'equipment' && renderEquipment()}
      {marker.type === 'illustration' && renderIllustration()}
      
      {/* Controls Overlay */}
      <AnimatePresence>
        {isSelected && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute -top-20 left-1/2 -translate-x-1/2 flex gap-1 bg-black/90 p-1.5 rounded-xl border border-white/20 shadow-2xl backdrop-blur-md z-[110] origin-bottom"
          >
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onUpdate(marker.id, { rotation: (marker.rotation - 15 + 360) % 360 });
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors active:scale-90"
              title="Rotate Left"
            >
              <RotateCcw size={14} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onUpdate(marker.id, { rotation: (marker.rotation + 15) % 360 });
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors active:scale-90"
              title="Rotate Right"
            >
              <RotateCw size={14} />
            </button>
            
            <div className="w-px h-4 bg-white/10 self-center mx-1" />

            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(marker);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors active:scale-90"
              title="Duplicate"
            >
              <Save size={14} />
            </button>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onRemove(marker.id);
                onSelect(null);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="p-1.5 hover:bg-red-500/20 rounded-lg text-red-400 hover:text-red-300 transition-colors active:scale-90"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onSelect(null);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors active:scale-90"
              title="Deselect"
            >
              <XCircle size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Handles */}
      {/* Removed old handles in favor of the Selection Box handles above */}
    </motion.div>
  );
};

export default function App() {
  const [markers, setMarkers] = useState<MarkerData[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanMode, setIsPanMode] = useState(false);
  const [isSpaceDown, setIsSpaceDown] = useState(false); // Track spacebar
  const [homeColor, setHomeColor] = useState(HOME_COLOR);
  const [awayColor, setAwayColor] = useState(AWAY_COLOR);
  const [history, setHistory] = useState<MarkerData[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const pitchRef = useRef<HTMLDivElement>(null);
  const regulationRef = useRef<HTMLDivElement>(null);

  const pushToHistory = useCallback((newMarkers: MarkerData[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newMarkers);
    // Limit history to 50 steps
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setMarkers(newMarkers);
  }, [history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setMarkers(history[prevIndex]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setMarkers(history[nextIndex]);
    }
  }, [history, historyIndex]);

  const addMarker = (
    type: 'player' | 'ball' | 'dot' | 'equipment' | 'illustration', 
    color: string, 
    label?: string, 
    equipmentType?: MarkerData['equipmentType'],
    illustrationType?: MarkerData['illustrationType'],
    team?: 'home' | 'away'
  ) => {
    // Default position at center of regulation pitch
    const newMarker: MarkerData = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      equipmentType,
      illustrationType,
      color,
      team,
      label,
      x: 500,
      y: 357,
      rotation: 0,
      width: type === 'player' ? 48 : (type === 'equipment' && equipmentType === 'goal' ? 96 : (type === 'illustration' ? (illustrationType === 'circle' || illustrationType === 'rect' || illustrationType === 'text' ? 120 : 100) : undefined)),
      height: type === 'equipment' && equipmentType === 'goal' ? 48 : (type === 'illustration' ? (illustrationType === 'rect' || illustrationType === 'text' ? 80 : 4) : undefined),
    };
    pushToHistory([...markers, newMarker]);
    setSelectedId(newMarker.id);
  };

  const duplicateMarker = (marker: MarkerData) => {
    const newMarker: MarkerData = {
      ...marker,
      id: Math.random().toString(36).substr(2, 9),
      x: marker.x + 20,
      y: marker.y + 20,
    };
    pushToHistory([...markers, newMarker]);
    setSelectedId(newMarker.id);
  };

  const changeTeamColor = (team: 'home' | 'away', newColor: string) => {
    if (team === 'home') setHomeColor(newColor);
    else setAwayColor(newColor);

    const newMarkers = markers.map(m => 
      m.type === 'player' && m.team === team ? { ...m, color: newColor } : m
    );
    pushToHistory(newMarkers);
  };

  const removeMarker = (id: string) => {
    pushToHistory(markers.filter(m => m.id !== id));
  };

  const updateMarker = (id: string, updates: Partial<MarkerData>) => {
    pushToHistory(markers.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  // Keyboard controls for Panning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpaceDown && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsSpaceDown(true);
        setIsPanMode(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpaceDown(false);
        setIsPanMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSpaceDown]);

  const handleSaveImage = useCallback(() => {
    if (pitchRef.current === null) return;

    // Capture the internal pitch content directly to get full resolution
    toPng(pitchRef.current, { 
      cacheBust: true,
      backgroundColor: '#22c55e',
      style: {
        transform: 'none', // Reset transformation for capture to get full pitch
      }
    })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'tactical-pitch.png';
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('oops, something went wrong!', err);
      });
  }, [pitchRef]);

  const handlePan = useCallback((x: number, y: number) => {
    if (!pitchRef.current?.parentElement) return;
    const container = pitchRef.current.parentElement;
    const w = container.offsetWidth;
    const h = container.offsetHeight;

    // Constraints: Don't allow showing space outside the canvas
    const maxPanX = (w * (zoom - 1)) / 2;
    const maxPanY = (h * (zoom - 1)) / 2;

    setPan({
      x: Math.min(Math.max(x, -maxPanX), maxPanX),
      y: Math.min(Math.max(y, -maxPanY), maxPanY)
    });
  }, [zoom, pitchRef]);

  const handlePitchClick = (clientX: number, clientY: number) => {
    if (isPanMode || !regulationRef.current) return;
    const rect = regulationRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / (rect.width / 1000);
    const y = (clientY - rect.top) / (rect.height / 714);
    
    // Deselect if clicking on empty pitch space
    setSelectedId(null);
  };

  const clearBoard = () => {
    pushToHistory([]);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-main)] flex flex-col font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="h-20 px-10 flex justify-between items-center bg-[var(--surface-color)] border-bottom border-white/10">
        <div className="title-group">
          <h1 className="text-xl font-semibold uppercase tracking-tight">Canada Soccer Coach Education</h1>
          <p className="text-xs text-[var(--text-dim)] mt-1">Session Builder Tool</p>
        </div>
        <div className="flex gap-4">
          <div className="flex bg-white/5 rounded-lg border border-white/10 overflow-hidden">
            <button 
              onClick={undo}
              disabled={historyIndex === 0}
              className="p-2 hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors border-r border-white/10"
              title="Undo"
            >
              <Undo2 size={18} />
            </button>
            <button 
              onClick={redo}
              disabled={historyIndex === history.length - 1}
              className="p-2 hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
              title="Redo"
            >
              <Redo2 size={18} />
            </button>
          </div>
          <button 
            onClick={clearBoard}
            className="px-4 py-2 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded transition-all text-xs font-semibold border border-white/10 flex items-center gap-2"
          >
            <Trash2 size={14} />
            Reset Pitch
          </button>
          <button 
            onClick={handleSaveImage}
            className="px-6 py-2 bg-[var(--text-main)] text-[var(--bg-color)] hover:bg-white/90 rounded font-semibold text-xs uppercase tracking-widest transition-all active:scale-95"
          >
            Save as Image
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex p-10 gap-10 items-start overflow-hidden">
        <div 
          className="flex-1 relative group"
          onPointerDown={(e) => handlePitchClick(e.clientX, e.clientY)}
        >
          <Pitch 
            pitchRef={pitchRef}
            regulationRef={regulationRef}
            zoom={zoom}
            pan={pan}
            isPanMode={isPanMode}
            onPan={handlePan}
          >
            <AnimatePresence>
              {markers.map((marker) => (
                <DraggableMarker 
                  key={marker.id} 
                  marker={marker} 
                  isSelected={selectedId === marker.id}
                  isPanMode={isPanMode}
                  onSelect={setSelectedId}
                  onUpdate={updateMarker} 
                  onRemove={removeMarker}
                  onDuplicate={duplicateMarker}
                />
              ))}
            </AnimatePresence>
          </Pitch>

          {/* Zoom Controls Overlay */}
          <div className="absolute bottom-6 right-6 flex flex-col gap-2 p-2 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl z-[150] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
              onClick={() => setZoom(Math.min(zoom + 0.2, 3))}
              className="p-3 hover:bg-white/10 rounded-lg text-white/80 transition-colors shadow-sm"
              title="Zoom In"
            >
              <ZoomIn size={20} />
            </button>
            <button 
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="p-3 hover:bg-white/10 rounded-lg text-white/80 transition-colors shadow-sm"
              title="Reset View"
            >
              <Search size={20} />
            </button>
            <button 
              onClick={() => setZoom(Math.max(zoom - 0.2, 0.5))}
              className="p-3 hover:bg-white/10 rounded-lg text-white/80 transition-colors shadow-sm"
              title="Zoom Out"
            >
              <ZoomOut size={20} />
            </button>
          </div>

          {/* Pan Indicator */}
          {isPanMode && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-full shadow-lg z-[150] flex items-center gap-2 animate-bounce">
              <Hand size={14} />
              PAN MODE ACTIVE
            </div>
          )}
        </div>

        {/* Sidebar Toolbar */}
        <aside className="w-[220px] bg-[var(--surface-color)] rounded-xl p-6 flex flex-col gap-8 shadow-xl">
          <div className="tool-section">
            <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest font-bold mb-4">View Tools</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsPanMode(!isPanMode)}
                className={`flex-1 p-3 rounded-lg border transition-all flex items-center justify-center gap-2 text-xs font-bold ${
                  isPanMode 
                    ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                    : 'bg-white/5 border-white/10 text-[var(--text-dim)] hover:bg-white/10'
                }`}
                title={isPanMode ? "Switch to Select Mode" : "Switch to Pan Mode"}
              >
                <Hand size={16} />
                {isPanMode ? 'Panning' : 'Select'}
              </button>
            </div>
          </div>

          <div className="tool-section">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest font-bold">Home Team</h3>
              <div className="flex gap-1 flex-wrap justify-end max-w-[80px]">
                {TEAM_COLORS.map(c => (
                  <button 
                    key={c} 
                    onClick={() => changeTeamColor('home', c)}
                    className={`w-3 h-3 rounded-full border border-white/20 ${homeColor === c ? 'ring-1 ring-white' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num) => (
                <button
                  key={`home-${num}`}
                  onClick={() => addMarker('player', homeColor, num.toString(), undefined, undefined, 'home')}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-lg border-2 border-white/20 hover:scale-110 transition-transform active:scale-90"
                  style={{ backgroundColor: homeColor }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="tool-section">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest font-bold">Away Team</h3>
              <div className="flex gap-1 flex-wrap justify-end max-w-[80px]">
                {TEAM_COLORS.map(c => (
                  <button 
                    key={c} 
                    onClick={() => changeTeamColor('away', c)}
                    className={`w-3 h-3 rounded-full border border-white/20 ${awayColor === c ? 'ring-1 ring-white' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num) => (
                <button
                  key={`away-${num}`}
                  onClick={() => addMarker('player', awayColor, num.toString(), undefined, undefined, 'away')}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-lg border-2 border-white/20 hover:scale-110 transition-transform active:scale-90"
                  style={{ backgroundColor: awayColor }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="tool-section">
            <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest mb-4 font-bold">Equipment</h3>
            <div className="flex flex-col gap-4">
              <div className="flex gap-3 items-center">
                <button
                  onClick={() => addMarker('ball', '#fff')}
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-black/10 hover:scale-110 transition-transform shadow-lg active:scale-90"
                  title="Ball"
                >
                  <div className="w-full h-full rounded-full border-[3px] border-black/10 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-black rounded-full" />
                  </div>
                </button>
                <div className="flex gap-1.5">
                  {DOT_COLORS.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => addMarker('dot', color)}
                      className="w-4 h-4 rounded-full border border-white/10 hover:scale-125 transition-all shadow-md"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                <button onClick={() => addMarker('equipment', '#fff', undefined, 'goal')} className="p-1 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" title="Goal">
                  <div className="w-8 h-4 border border-white/60 relative">
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 opacity-20"><div className="border-[0.1px] border-white" /><div className="border-[0.1px] border-white" /><div className="border-[0.1px] border-white" /><div className="border-[0.1px] border-white" /><div className="border-[0.1px] border-white" /><div className="border-[0.1px] border-white" /></div>
                  </div>
                </button>
                <button onClick={() => addMarker('equipment', '#fff', undefined, 'pole')} className="p-1 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" title="Pole">
                  <div className="w-0.5 h-6 bg-white rounded-full" />
                </button>
                <button onClick={() => addMarker('equipment', '#fff', undefined, 'mannequin')} className="p-1 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" title="Mannequin">
                  <div className="w-3 h-6 border border-white/60 rounded-t-lg" />
                </button>
              </div>
            </div>
          </div>

          <div className="tool-section">
            <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest mb-4 font-bold">Illustration</h3>
            <div className="grid grid-cols-4 gap-2">
              <button 
                onClick={() => addMarker('illustration', '#ffffff', undefined, undefined, 'line')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Line"
              >
                <Minus size={18} />
              </button>
              <button 
                onClick={() => addMarker('illustration', '#ffffff', undefined, undefined, 'dotted-line')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Dotted Line"
              >
                <div className="flex gap-0.5">
                  <div className="w-1 h-0.5 bg-white" />
                  <div className="w-1 h-0.5 bg-white" />
                  <div className="w-1 h-0.5 bg-white" />
                </div>
              </button>
              <button 
                onClick={() => addMarker('illustration', '#ffffff', undefined, undefined, 'arrow')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Arrow"
              >
                <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => addMarker('illustration', '#ffffff', undefined, undefined, 'dotted-arrow')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Dotted Arrow"
              >
                <div className="relative flex items-center w-5 h-4 overflow-hidden">
                  <div className="flex-1 border-t border-dotted border-white h-0" />
                  <div className="w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[5px] border-l-white" />
                </div>
              </button>
              <button 
                onClick={() => addMarker('illustration', '#3b82f6', undefined, undefined, 'rect')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Shaded Area (Rect)"
              >
                <Square size={18} className="text-blue-400 opacity-60" />
              </button>
              <button 
                onClick={() => addMarker('illustration', '#ef4444', undefined, undefined, 'circle')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Shaded Area (Circle)"
              >
                <LucideCircle size={18} className="text-red-400 opacity-60" />
              </button>
              <button 
                onClick={() => addMarker('illustration', '#ffffff', undefined, undefined, 'text')} 
                className="p-2 hover:bg-white/5 rounded border border-white/10 flex items-center justify-center" 
                title="Text Box"
              >
                <Type size={18} />
              </button>
            </div>
          </div>

          <div className="tool-section mt-auto">
            <h3 className="text-[11px] text-[var(--text-dim)] uppercase tracking-widest mb-2 font-bold">Instructions</h3>
            <p className="text-[11px] text-[var(--text-dim)] leading-relaxed">
              Drag players from the list and drop them anywhere on the green pitch to set your formation.
            </p>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="px-10 py-4 flex justify-center items-center text-[var(--text-dim)] text-[9px] uppercase tracking-[0.3em] font-medium border-t border-white/5">
        <span>© 2026 Canada Soccer</span>
      </footer>
    </div>
  );
}
