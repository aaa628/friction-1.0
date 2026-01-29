
import React from 'react';

interface ConfidenceSliderProps {
  value: number;
  onChange: (val: number) => void;
}

const ConfidenceSlider: React.FC<ConfidenceSliderProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div className="space-y-4">
          <label className="text-[11px] uppercase tracking-[0.6em] text-zinc-600 font-black flex items-center gap-3">
            <span className="w-1.5 h-1.5 bg-zinc-800"></span>
            Subjective Certainty
          </label>
          <div className="text-[10px] text-zinc-700 font-bold uppercase tracking-[0.3em]">
            Measured attachment to initial claim
          </div>
        </div>
        <div className="relative">
            <span className="heading-bold text-7xl md:text-9xl text-white opacity-90">{value}%</span>
            <div className="absolute -inset-4 bg-white/5 blur-3xl rounded-full -z-10 animate-pulse"></div>
        </div>
      </div>
      
      <div className="relative group pt-4">
        <input
          type="range"
          min="40"
          max="100"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-[1px] bg-zinc-800 appearance-none cursor-pointer accent-white hover:bg-zinc-700 transition-all"
        />
        
        <div className="flex justify-between mt-10">
          <div className="flex flex-col gap-2">
            <span className={`text-[9px] uppercase font-bold tracking-[0.4em] transition-all duration-500 ${value < 60 ? 'text-white' : 'text-zinc-800'}`}>Malleable</span>
            <div className={`h-[1px] transition-all duration-500 ${value < 60 ? 'w-full bg-white' : 'w-4 bg-zinc-900'}`}></div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`text-[9px] uppercase font-bold tracking-[0.4em] transition-all duration-500 ${value > 90 ? 'text-red-500' : 'text-zinc-800'}`}>Dogmatic</span>
            <div className={`h-[1px] transition-all duration-500 ${value > 90 ? 'w-full bg-red-600' : 'w-4 bg-zinc-900'}`}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfidenceSlider;
