
import React, { useState } from 'react';
import { GridConfig, GridType, PAGE_SIZES, PageSizeKey } from '../types';
import { 
  Settings2, 
  Grid3X3, 
  AlignJustify, 
  Music, 
  Grip,
  Download,
  Printer,
  Triangle,
  Hexagon,
  FileText,
  Shapes
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface SidebarProps {
  config: GridConfig;
  onChange: (newConfig: GridConfig) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ config, onChange }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleChange = (key: keyof GridConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('paper-preview');
    if (!element) return;

    setIsExporting(true);

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const pageDim = PAGE_SIZES[config.pageSize];
      const isLandscape = pageDim.width > pageDim.height;
      
      const pdf = new jsPDF({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pageDim.width, pageDim.height]
      });

      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, pageDim.width, pageDim.height);
      pdf.save(`gridgen-${config.type.toLowerCase()}-${config.pageSize}.pdf`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出 PDF 失败，请尝试直接打印');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full md:w-80 bg-white border-r border-gray-200 h-full flex flex-col no-print z-20">
      
      {/* Header */}
      <div className="p-5 border-b border-gray-100 flex items-center gap-2 bg-slate-900 text-white">
        <Grid3X3 className="w-6 h-6 text-emerald-400" />
        <div>
          <h1 className="font-bold text-lg leading-tight">GridGen 网格大师</h1>
          <p className="text-xs text-slate-400">专业网格纸生成器</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-8">
        
        {/* Page Size Selector */}
        <section>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 block">
            页面尺寸
          </label>
          <div className="relative">
            <select
              value={config.pageSize}
              onChange={(e) => handleChange('pageSize', e.target.value as PageSizeKey)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-emerald-500 appearance-none"
            >
              {Object.entries(PAGE_SIZES).map(([key, size]) => (
                <option key={key} value={key}>
                  {size.label}
                </option>
              ))}
            </select>
            <FileText className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </section>

        {/* Grid Type Selector */}
        <section>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 block">
            网格类型
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: GridType.GRAPH, label: '方格', icon: Grid3X3 },
              { id: GridType.LINED, label: '横线', icon: AlignJustify },
              { id: GridType.DOT, label: '点阵', icon: Grip },
              { id: GridType.TRIANGLE, label: '三角网', icon: Triangle },
              { id: GridType.ISO_DOT, label: '三角点', icon: Grip, rotate: true },
              { id: GridType.HEXAGON, label: '蜂巢', icon: Hexagon },
              { id: GridType.PENTAGON, label: '五边形', icon: Shapes },
              { id: GridType.MUSIC, label: '五线谱', icon: Music },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => handleChange('type', type.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                  config.type === type.id
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-200 hover:bg-gray-50'
                }`}
              >
                <type.icon className={`w-6 h-6 mb-1 ${type.rotate ? 'rotate-45' : ''}`} />
                <span className="text-xs font-medium">{type.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Style Settings */}
        <section className="space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Settings2 className="w-4 h-4 text-gray-400" />
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              样式设置
            </label>
          </div>

          <ControlGroup label={`网格间距 (${config.spacing}mm)`}>
            <input
              type="range"
              min="2"
              max="50"
              step="0.5"
              value={config.spacing}
              onChange={(e) => handleChange('spacing', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </ControlGroup>

          {config.type === GridType.MUSIC && (
            <ControlGroup label={`谱表间距 (${config.staveSpacing || 15}mm)`}>
              <input
                type="range"
                min="5"
                max="50"
                step="1"
                value={config.staveSpacing || 15}
                onChange={(e) => handleChange('staveSpacing', parseFloat(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </ControlGroup>
          )}

          <ControlGroup label={`线条粗细 (${config.strokeWidth}px)`}>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={config.strokeWidth}
              onChange={(e) => handleChange('strokeWidth', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </ControlGroup>

          <ControlGroup label={`透明度 (${Math.round(config.opacity * 100)}%)`}>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={config.opacity}
              onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </ControlGroup>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">线条颜色</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-mono uppercase">{config.color}</span>
              <input
                type="color"
                value={config.color}
                onChange={(e) => handleChange('color', e.target.value)}
                className="h-8 w-12 p-0 border-0 rounded cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Margins */}
        <section className="space-y-4 pt-4 border-t border-gray-100">
           <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
            页边距 (毫米)
          </label>
          
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
             <MarginSlider label="上边距" value={config.marginTop} onChange={(v) => handleChange('marginTop', v)} />
             <MarginSlider label="下边距" value={config.marginBottom} onChange={(v) => handleChange('marginBottom', v)} />
             <MarginSlider label="左边距" value={config.marginLeft} onChange={(v) => handleChange('marginLeft', v)} />
             <MarginSlider label="右边距" value={config.marginRight} onChange={(v) => handleChange('marginRight', v)} />
          </div>
        </section>

      </div>

      {/* Footer / Actions */}
      <div className="p-5 border-t border-gray-200 bg-gray-50 flex flex-col gap-3">
        <button
          onClick={handlePrint}
          className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 py-3 px-4 rounded-xl font-medium transition-colors"
        >
          <Printer className="w-5 h-5" />
          <span>直接打印</span>
        </button>

        <button
          onClick={handleDownloadPDF}
          disabled={isExporting}
          className={`w-full flex items-center justify-center gap-2 text-white py-3 px-4 rounded-xl font-medium transition-colors shadow-lg shadow-slate-200 ${
            isExporting ? 'bg-emerald-600 cursor-wait' : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {isExporting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
          <span>{isExporting ? '生成中...' : '下载 PDF'}</span>
        </button>
      </div>
    </div>
  );
};

const ControlGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <div className="flex justify-between mb-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </div>
    {children}
  </div>
);

// Updated Margin Input to be a Slider
const MarginSlider: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between items-center">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-mono font-medium text-emerald-600">{value}mm</span>
    </div>
    <input
      type="range"
      min="0"
      max="80"
      step="1"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full accent-emerald-500 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
    />
  </div>
);
