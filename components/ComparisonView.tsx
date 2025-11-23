import React from 'react';
import { GeneratedImage } from '../types';

interface ComparisonViewProps {
  originalImage: string | null;
  generatedImage: GeneratedImage | null;
  isGenerating: boolean;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ originalImage, generatedImage, isGenerating }) => {
  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-[400px]">
      {/* Left: Original / Canvas */}
      <div className="relative bg-zinc-900 rounded-xl border border-zinc-800 shadow-xl overflow-hidden flex flex-col">
        <div className="h-10 border-b border-zinc-800 bg-zinc-800/50 flex items-center px-4 justify-between">
            <span className="text-xs font-medium text-zinc-400"><i className="fa-regular fa-image mr-2"></i>参考图输入</span>
        </div>
        <div className="flex-1 bg-grid-pattern relative flex items-center justify-center p-4">
            {originalImage ? (
                <img src={originalImage} alt="Original" className="max-w-full max-h-full object-contain shadow-2xl" />
            ) : (
                <div className="text-zinc-600 text-center">
                    <i className="fa-solid fa-arrow-left mr-2"></i>
                    上传地图以开始
                </div>
            )}
        </div>
      </div>

      {/* Right: Result */}
      <div className="relative bg-zinc-900 rounded-xl border border-zinc-800 shadow-xl overflow-hidden flex flex-col">
         <div className="h-10 border-b border-zinc-800 bg-zinc-800/50 flex items-center px-4 justify-between">
            <span className="text-xs font-medium text-amber-500"><i className="fa-solid fa-wand-magic-sparkles mr-2"></i>AI 生成结果</span>
            {generatedImage && (
                <span className="text-[10px] text-zinc-500 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                    {new Date(generatedImage.timestamp).toLocaleTimeString()}
                </span>
            )}
        </div>
        <div className="flex-1 bg-grid-pattern relative flex items-center justify-center p-4">
            {isGenerating ? (
                <div className="flex flex-col items-center">
                     <div className="relative w-16 h-16 mb-4">
                        <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                     </div>
                     <p className="text-amber-500 font-medium animate-pulse">正在锻造新世界...</p>
                     <p className="text-zinc-500 text-xs mt-2">这可能需要约 30 秒</p>
                </div>
            ) : generatedImage ? (
                <img src={generatedImage.url} alt="Generated" className="max-w-full max-h-full object-contain shadow-2xl" />
            ) : (
                <div className="text-zinc-600 text-center">
                    结果将显示在这里
                </div>
            )}
        </div>
      </div>
    </div>
  );
};