import React, { useCallback } from 'react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  currentImage: string | null;
  onClear: () => void;
  heightClass?: string;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageSelected, 
  currentImage, 
  onClear, 
  heightClass = "h-64",
  label = "上传参考地图"
}) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        onImageSelected(e.dataTransfer.files[0]);
      }
    },
    [onImageSelected]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageSelected(e.target.files[0]);
    }
  };

  if (currentImage) {
    return (
      <div className={`relative group w-full ${heightClass} bg-zinc-900 rounded-lg border border-zinc-700 overflow-hidden flex items-center justify-center`}>
        <img src={currentImage} alt="Reference" className="max-h-full max-w-full object-contain" />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={onClear}
            className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-500 transition-colors"
          >
            <i className="fa-solid fa-trash mr-2"></i> 移除
          </button>
        </div>
        <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            参考地图
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className={`w-full ${heightClass} border-2 border-dashed border-zinc-700 hover:border-amber-500/50 hover:bg-zinc-800/50 rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer bg-zinc-900/30`}
    >
      <input
        type="file"
        id="file-upload"
        className="hidden"
        accept="image/*"
        onChange={handleFileInput}
      />
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer w-full h-full justify-center">
        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 shadow-inner">
            <i className="fa-solid fa-cloud-arrow-up text-2xl text-zinc-500"></i>
        </div>
        <p className="text-zinc-300 font-medium mb-1">{label}</p>
        <p className="text-zinc-500 text-xs">拖拽或点击上传</p>
        <p className="text-zinc-600 text-[10px] mt-4">支持 JPG, PNG (最大 5MB)</p>
      </label>
    </div>
  );
};