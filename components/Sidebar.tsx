
import React from 'react';
import { Interaction } from '../types';

interface SidebarProps {
  history: Interaction[];
  onSelect: (item: Interaction) => void;
  activeId?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ history, onSelect, activeId }) => {
  return (
    <aside className="w-full md:w-20 lg:w-24 border-r border-white/5 flex flex-col h-full bg-black z-[60] transition-all duration-700 relative overflow-hidden group hover:md:w-80">
      <div className="h-32 flex items-center justify-center border-b border-white/5 bg-black">
        <div className="w-8 h-8 flex flex-col justify-between p-2 group-hover:rotate-90 transition-transform duration-700 opacity-20 group-hover:opacity-100">
          <div className="h-[1px] w-full bg-white"></div>
          <div className="h-[1px] w-full bg-white"></div>
          <div className="h-[1px] w-full bg-white"></div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {history.length === 0 ? (
          <div className="py-24 flex flex-col items-center gap-12 text-[9px] font-bold tracking-[0.5em] text-zinc-800 [writing-mode:vertical-lr] opacity-40">
            NULL_ARCHIVE
          </div>
        ) : (
          history.slice().reverse().map((item, idx) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className={`w-full text-left transition-all duration-500 relative flex flex-col items-center py-10 border-b border-white/5 ${
                activeId === item.id ? 'bg-white/5' : 'hover:bg-white/[0.02]'
              }`}
            >
              <div className="text-[10px] mono text-zinc-700 font-black mb-6">
                .{String(history.length - idx).padStart(2, '0')}
              </div>
              
              {/* Collapsed state indicator */}
              <div className="w-1 h-1 bg-zinc-800 rounded-full group-hover:hidden"></div>

              {/* Expanded content */}
              <div className="hidden group-hover:flex flex-col gap-4 px-8 w-full animate-in fade-in duration-700">
                <p className={`text-[11px] font-bold tracking-tight mb-2 line-clamp-2 transition-colors duration-500 ${activeId === item.id ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                  "{item.initialThought}"
                </p>
                <div className="flex justify-between items-center text-[8px] uppercase tracking-[0.3em] text-zinc-600 font-black border-t border-white/5 pt-4">
                   <span className="text-red-600">{item.mode}</span>
                   <span>{item.confidence}%</span>
                </div>
              </div>

              {activeId === item.id && (
                <div className="absolute right-0 top-0 bottom-0 w-[3px] bg-red-600 shadow-[0_0_15px_rgba(255,0,0,0.4)]"></div>
              )}
            </button>
          ))
        )}
      </div>

      <div className="py-12 flex flex-col items-center gap-10">
         <div className="text-[9px] font-bold tracking-[0.5em] text-zinc-800 [writing-mode:vertical-lr] uppercase">
            History_Stream
         </div>
         <div className="w-[1px] h-16 bg-zinc-900 group-hover:h-24 transition-all duration-1000"></div>
      </div>
    </aside>
  );
};

export default Sidebar;
