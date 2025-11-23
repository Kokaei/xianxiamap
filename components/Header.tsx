
import React from 'react';
import { Button } from './Button';

interface HeaderProps {
  onToggleHistory?: () => void;
  showHistory?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleHistory, showHistory }) => {
  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-900 flex items-center px-6 justify-between select-none z-20 relative">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-red-700 rounded flex items-center justify-center shadow-lg shadow-amber-900/20">
          <i className="fa-solid fa-dragon text-white text-sm"></i>
        </div>
        <div>
          <h1 className="text-lg font-bold text-zinc-100 tracking-wide">仙侠地图工坊 <span className="text-amber-500">AI</span></h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">MMORPG 游戏资产生成器</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {onToggleHistory && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onToggleHistory}
            className={showHistory ? "text-amber-500 bg-zinc-800" : "text-zinc-400"}
            title="历史记录"
          >
            <i className="fa-solid fa-clock-rotate-left mr-2"></i>
            历史记录
          </Button>
        )}
      </div>
    </header>
  );
};
