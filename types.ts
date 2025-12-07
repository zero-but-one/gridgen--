
export enum GridType {
  LINED = 'LINED',           // 横线
  GRAPH = 'GRAPH',           // 方格
  DOT = 'DOT',               // 点阵
  MUSIC = 'MUSIC',           // 五线谱
  TRIANGLE = 'TRIANGLE',     // 三角形 (Isometric)
  ISO_DOT = 'ISO_DOT',       // 三角点阵 (Isometric Dot)
  HEXAGON = 'HEXAGON',       // 六边形/蜂巢
  PENTAGON = 'PENTAGON'      // 五边形 (Cairo)
}

export type PageSizeKey = 'A3' | 'A4' | 'A5' | 'B5' | 'US_LETTER' | 'US_LEGAL';

export interface PageDimension {
  width: number; // mm
  height: number; // mm
  label: string;
}

export const PAGE_SIZES: Record<PageSizeKey, PageDimension> = {
  A3: { width: 297, height: 420, label: 'A3 (297 x 420 mm)' },
  A4: { width: 210, height: 297, label: 'A4 (210 x 297 mm)' },
  A5: { width: 148, height: 210, label: 'A5 (148 x 210 mm)' },
  B5: { width: 176, height: 250, label: 'B5 (176 x 250 mm)' },
  US_LETTER: { width: 215.9, height: 279.4, label: 'US Letter' },
  US_LEGAL: { width: 215.9, height: 355.6, label: 'US Legal' },
};

export interface GridConfig {
  type: GridType;
  pageSize: PageSizeKey;
  spacing: number; // in mm
  strokeWidth: number; // in px
  opacity: number; // 0 to 1
  color: string;
  marginTop: number; // mm
  marginBottom: number; // mm
  marginLeft: number; // mm
  marginRight: number; // mm
  // Specific for music
  staveSpacing?: number; // Distance between staff groups in mm
}

export const DEFAULT_CONFIG: GridConfig = {
  type: GridType.GRAPH,
  pageSize: 'A4',
  spacing: 5,
  strokeWidth: 0.5,
  opacity: 0.4,
  color: '#000000',
  marginTop: 10,
  marginBottom: 10,
  marginLeft: 10,
  marginRight: 10,
  staveSpacing: 15,
};
