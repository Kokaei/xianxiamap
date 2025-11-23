
import React from 'react';
import { HistoryItem, GeneratedImage } from '../types';
import { MAP_STYLES } from '../constants';

interface HistoryPanelProps {
  history: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  isOpen: boolean;
  currentId?: string;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ 
  history, 
  onRestore, 
  onDelete, 
  onClear,
  isOpen,
  currentId
}) => {
  if (!isOpen) return null;

  return (
    <aside className="w-80 flex-shrink-0 bg-zinc-900 border-l border-zinc-800 flex flex-col h-full z-10">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/90 backdrop-blur">
        <h3 className="font-bold text-zinc-200"><i className="fa-solid fa-clock-rotate-left mr-2 text-amber-500"></i>历史记录</h3>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            className="text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            清空
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {history.length === 0 ? (
          <div className="text-center py-10 text-zinc-600">
            <i className="fa-regular fa-folder-open text-3xl mb-3 opacity-50"></i>
            <p className="text-sm">暂无生成记录</p>
            <p className="text-xs mt-1">生成的地图会自动保存在这里</p>
          </div>
        ) : (
          history.map((item) => {
            const styleName = MAP_STYLES.find(s => s.id === item.config.stylePreset)?.name || "自定义";
            const isActive = currentId === item.id;

            return (
              <div 
                key={item.id} 
                className={`group relative bg-zinc-800/50 rounded-lg border ${isActive ? 'border-amber-500/50 ring-1 ring-amber-500/20' : 'border-zinc-700 hover:border-zinc-600'} transition-all overflow-hidden`}
              >
                {/* Delete Button */}
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                  className="absolute top-2 right-2 w-6 h-6 bg-black/50 hover:bg-red-600 rounded text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-20"
                  title="删除此记录"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>

                {/* Click to Restore */}
                <div 
                  onClick={() => onRestore(item)}
                  className="cursor-pointer"
                >
                  <div className="aspect-video w-full bg-zinc-950 relative overflow-hidden">
                     <img 
                        src={`data:image/png;base64,${item.generatedImageBase64}`} 
                        alt="Generated" 
                        className="w-full h-full object-cover"
                     />
                     <div className="absolute bottom-0 left-0 w-1/3 h-1/3 border-t border-r border-zinc-700 shadow-lg">
                        <img 
                            src={`data:image/jpeg;base64,${item.originalImageBase64}`} 
                            alt="Original" 
                            className="w-full h-full object-cover"
                        />
                     </div>
                  </div>
                  
                  <div className="p-3">
                    <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold text-amber-500 truncate">{styleName}</span>
                        <span className="text-[10px] text-zinc-500">{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 line-clamp-2 h-8 leading-4">
                        {item.config.prompt || "无额外描述"}
                    </p>
                    <div className="flex gap-2 mt-2">
                        <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500 border border-zinc-700/50">
                            {item.config.aspectRatio}
                        </span>
                         <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500 border border-zinc-700/50">
                            LOD {item.config.detailLevel}
                        </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
