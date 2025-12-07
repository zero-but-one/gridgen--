import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Paper } from './components/Paper';
import { DEFAULT_CONFIG, GridConfig, PAGE_SIZES } from './types';
import { Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [config, setConfig] = useState<GridConfig>(DEFAULT_CONFIG);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentPage = PAGE_SIZES[config.pageSize];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100 font-sans">
      
      {/* Mobile Menu Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="md:hidden fixed bottom-6 right-6 z-50 bg-slate-900 text-white p-3 rounded-full shadow-xl no-print"
      >
        {isSidebarOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 shadow-2xl md:shadow-none
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar config={config} onChange={setConfig} />
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Preview Area */}
      <main className="flex-1 relative overflow-auto bg-gray-100 flex flex-col">
        {/* Toolbar / Header for Main Area */}
        <div className="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center no-print sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded uppercase">
              {currentPage.label} 预览
            </span>
          </div>
          <div className="text-xs text-gray-500 hidden sm:block">
            所见即所得，支持高清打印
          </div>
        </div>

        {/* Paper Container */}
        <div className="flex-1 p-8 md:p-12 overflow-auto flex justify-center items-start print:p-0">
          <Paper id="paper-preview" config={config} />
        </div>
      </main>

    </div>
  );
};

export default App;