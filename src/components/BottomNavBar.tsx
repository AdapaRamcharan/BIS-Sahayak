import React from 'react';
import { NavigationTab } from '../types';

interface BottomNavBarProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  setCurrentTab,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center gap-1 border-t border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-[0_-12px_32px_rgba(23,43,58,0.10)] backdrop-blur-xl md:hidden pb-safe">
      {/* Home Button */}
      <button
        onClick={() => setCurrentTab('home')}
        className={`relative flex min-w-16 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all ${
          currentTab === 'home'
            ? 'bg-[#fff4e9] text-[#a95614] shadow-[inset_0_0_0_1px_rgba(198,106,22,0.18)]'
            : 'text-[#5f7180] hover:bg-[#f2f5f7] hover:text-[#172b3a]'
        }`}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: currentTab === 'home' ? "'FILL' 1" : "'FILL' 0" }}
        >
          home
        </span>
        <span className="font-space mt-0.5 text-[10px] font-bold">Home</span>
        {currentTab === 'home' && <span className="absolute -top-2 h-0.5 w-7 rounded-full bg-[#c66a16]" />}
      </button>

      {/* Assistant Button */}
      <button
        onClick={() => setCurrentTab('assistant')}
        className={`relative flex min-w-16 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all ${
          currentTab === 'assistant'
            ? 'bg-[#eef7f2] text-[#277a54] shadow-[inset_0_0_0_1px_rgba(39,122,84,0.18)]'
            : 'text-[#5f7180] hover:bg-[#f2f5f7] hover:text-[#172b3a]'
        }`}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: currentTab === 'assistant' ? "'FILL' 1" : "'FILL' 0" }}
        >
          smart_toy
        </span>
        <span className="font-space mt-0.5 text-[10px] font-bold">Assistant</span>
        {/* Active green pulsing dot when assistant is ready */}
        {currentTab === 'assistant' && (
          <div className="absolute -right-0.5 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#277a54]" />
        )}
      </button>

      {/* Finder Button */}
      <button
        onClick={() => setCurrentTab('finder')}
        className={`relative flex min-w-16 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all ${
          currentTab === 'finder'
            ? 'bg-[#fff4e9] text-[#a95614] shadow-[inset_0_0_0_1px_rgba(198,106,22,0.18)]'
            : 'text-[#5f7180] hover:bg-[#f2f5f7] hover:text-[#172b3a]'
        }`}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: currentTab === 'finder' ? "'FILL' 1" : "'FILL' 0" }}
        >
          search
        </span>
        <span className="font-space mt-0.5 text-[10px] font-bold">Finder</span>
        {currentTab === 'finder' && <span className="absolute -top-2 h-0.5 w-7 rounded-full bg-[#c66a16]" />}
      </button>

      {/* Services Button */}
      <button
        onClick={() => setCurrentTab('services')}
        className={`relative flex min-w-16 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all ${
          currentTab === 'services'
            ? 'bg-[#fff4e9] text-[#a95614] shadow-[inset_0_0_0_1px_rgba(198,106,22,0.18)]'
            : 'text-[#5f7180] hover:bg-[#f2f5f7] hover:text-[#172b3a]'
        }`}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: currentTab === 'services' ? "'FILL' 1" : "'FILL' 0" }}
        >
          grid_view
        </span>
        <span className="font-space mt-0.5 text-[10px] font-bold">Services</span>
        {currentTab === 'services' && <span className="absolute -top-2 h-0.5 w-7 rounded-full bg-[#c66a16]" />}
      </button>
    </nav>
  );
};
