
import React from 'react';
import { GridConfig, GridType, PAGE_SIZES } from '../types';

interface PaperProps {
  config: GridConfig;
  id?: string;
}

const MM_TO_PX = 3.7795275591; // 1mm = ~3.78px

export const Paper: React.FC<PaperProps> = ({ config, id }) => {
  // Get dimensions based on selected page size
  const pageDim = PAGE_SIZES[config.pageSize];
  const widthMm = pageDim.width;
  const heightMm = pageDim.height;
  
  const widthPx = widthMm * MM_TO_PX;
  const heightPx = heightMm * MM_TO_PX;

  const contentWidthMm = widthMm - config.marginLeft - config.marginRight;
  const contentHeightMm = heightMm - config.marginTop - config.marginBottom;

  // Convert mm settings to unitless (userspace) values for SVG
  const spacing = config.spacing * MM_TO_PX;
  const staveSpacing = (config.staveSpacing || 20) * MM_TO_PX;
  
  const patternId = `grid-pattern-${config.type}`;

  // IMPORTANT: This offset ensures the pattern starts exactly at the top-left corner of the content area (margin box)
  const patternTransform = `translate(${config.marginLeft * MM_TO_PX}, ${config.marginTop * MM_TO_PX})`;

  const renderPatternDef = () => {
    switch (config.type) {
      case GridType.LINED:
        return (
          <pattern id={patternId} width="100%" height={spacing} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            <line x1="0" y1={spacing} x2="100%" y2={spacing} stroke={config.color} strokeWidth={config.strokeWidth} strokeOpacity={config.opacity} />
          </pattern>
        );

      case GridType.GRAPH:
        return (
          <pattern id={patternId} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            <path d={`M ${spacing} 0 L ${spacing} ${spacing} L 0 ${spacing}`} fill="none" stroke={config.color} strokeWidth={config.strokeWidth} strokeOpacity={config.opacity} />
          </pattern>
        );

      case GridType.DOT:
        const dotRadius = Math.max(config.strokeWidth, 1.5);
        return (
          <pattern id={patternId} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            <circle cx={spacing} cy={spacing} r={dotRadius / 2} fill={config.color} fillOpacity={config.opacity} />
          </pattern>
        );
      
      case GridType.MUSIC:
        const staffHeight = spacing * 4; 
        const blockHeight = staffHeight + staveSpacing;
        return (
          <pattern id={patternId} width="100%" height={blockHeight} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1="0" y1={i * spacing + config.strokeWidth} x2="100%" y2={i * spacing + config.strokeWidth} stroke={config.color} strokeWidth={config.strokeWidth} strokeOpacity={config.opacity} />
            ))}
          </pattern>
        );

      case GridType.TRIANGLE:
        // Isometric Grid
        const isoHeight = spacing * Math.sin(Math.PI / 3);
        return (
          <pattern id={patternId} width={spacing} height={isoHeight * 2} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            <path 
              d={`M 0 ${isoHeight*2} L ${spacing/2} ${isoHeight} L ${spacing} ${isoHeight*2} M 0 0 L ${spacing/2} ${isoHeight} L ${spacing} 0 M 0 0 L ${spacing} 0 M 0 ${isoHeight*2} L ${spacing} ${isoHeight*2}`} 
              fill="none" 
              stroke={config.color} 
              strokeWidth={config.strokeWidth} 
              strokeOpacity={config.opacity} 
            />
          </pattern>
        );

      case GridType.ISO_DOT:
        const isoDotHeight = spacing * Math.sin(Math.PI / 3);
        const isoRadius = Math.max(config.strokeWidth, 1.5) / 2;
        return (
          <pattern id={patternId} width={spacing} height={isoDotHeight * 2} patternUnits="userSpaceOnUse" patternTransform={patternTransform}>
            <circle cx={0} cy={0} r={isoRadius} fill={config.color} fillOpacity={config.opacity} />
            <circle cx={spacing} cy={0} r={isoRadius} fill={config.color} fillOpacity={config.opacity} />
            <circle cx={spacing/2} cy={isoDotHeight} r={isoRadius} fill={config.color} fillOpacity={config.opacity} />
            <circle cx={0} cy={isoDotHeight * 2} r={isoRadius} fill={config.color} fillOpacity={config.opacity} />
            <circle cx={spacing} cy={isoDotHeight * 2} r={isoRadius} fill={config.color} fillOpacity={config.opacity} />
          </pattern>
        );

      case GridType.HEXAGON:
        // Honeycomb pattern (Pointy topped)
        // Side length 'a'
        const a = spacing; 
        const hexW = Math.sqrt(3) * a; // Width of unit tile
        const hexH = 3 * a;            // Height of unit tile (vertical repeat distance)
        
        // We draw the minimum lines required to tile without overlap
        // 1. Top chevron: (0, a/2) -> (w/2, 0) -> (w, a/2)
        // 2. Bottom chevron: (0, 1.5a) -> (w/2, 2a) -> (w, 1.5a)
        // 3. Left vertical: (0, a/2) -> (0, 1.5a)
        // 4. Bottom vertical tail: (w/2, 2a) -> (w/2, 3a)
        
        return (
          <pattern 
            id={patternId} 
            width={hexW} 
            height={hexH} 
            patternUnits="userSpaceOnUse" 
            patternTransform={patternTransform}
          >
            <path 
              d={`
                M 0 ${a/2} L ${hexW/2} 0 L ${hexW} ${a/2}
                M 0 ${1.5*a} L ${hexW/2} ${2*a} L ${hexW} ${1.5*a}
                M 0 ${a/2} L 0 ${1.5*a}
                M ${hexW/2} ${2*a} L ${hexW/2} ${3*a}
              `}
              fill="none"
              stroke={config.color}
              strokeWidth={config.strokeWidth}
              strokeOpacity={config.opacity}
              strokeLinecap="butt"
              strokeLinejoin="miter"
            />
          </pattern>
        );

      case GridType.PENTAGON:
        // Cairo Pentagonal Tiling
        // pSize is the size of the repeating unit (containing 4 pentagons)
        const pSize = spacing * 2; 
        const q = pSize * 0.25; // quarter
        const h = pSize * 0.5;  // half
        const t = pSize * 0.75; // three-quarters
        
        return (
          <pattern 
            id={patternId} 
            width={pSize} 
            height={pSize} 
            patternUnits="userSpaceOnUse" 
            patternTransform={patternTransform}
          >
             {/* 
                Draw logic optimized for continuous lines to improve corner joins.
                1. Frame Borders (Top & Left)
                2. Top Strut + Top-Right Diamond + Right Strut
                3. Bottom Strut + Bottom-Left Diamond + Left Strut
                4. Remaining Diamond sides
             */}
             <path 
              d={`
                M 0 0 L ${pSize} 0
                M 0 0 L 0 ${pSize}
                M ${h} 0 L ${h} ${q} L ${t} ${h} L ${pSize} ${h}
                M ${h} ${pSize} L ${h} ${t} L ${q} ${h} L 0 ${h}
                M ${q} ${h} L ${h} ${q}
                M ${h} ${t} L ${t} ${h}
              `}
               fill="none" 
               stroke={config.color} 
               strokeWidth={config.strokeWidth} 
               strokeOpacity={config.opacity} 
               strokeLinecap="butt"
               strokeLinejoin="miter"
             />
          </pattern>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      id={id}
      className="print-container bg-white shadow-xl transition-all duration-300 ease-in-out mx-auto relative overflow-hidden"
      style={{
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        // Maintain visual aspect ratio for screen
        aspectRatio: `${widthMm}/${heightMm}` 
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${widthPx} ${heightPx}`}
        xmlns="http://www.w3.org/2000/svg"
        className="block"
      >
        <defs>
          {renderPatternDef()}
        </defs>

        {/* Background Color (White) */}
        <rect x="0" y="0" width="100%" height="100%" fill="white" />

        {/* 
          Main Grid Area 
          This Rect is now exactly aligned with the pattern via patternTransform in the defs
        */}
        <rect
          x={config.marginLeft * MM_TO_PX}
          y={config.marginTop * MM_TO_PX}
          width={Math.max(0, contentWidthMm * MM_TO_PX)}
          height={Math.max(0, contentHeightMm * MM_TO_PX)}
          fill={`url(#${patternId})`}
        />
      </svg>
    </div>
  );
};
