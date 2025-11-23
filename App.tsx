
import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { Button } from './components/Button';
import { ImageUploader } from './components/ImageUploader';
import { ComparisonView } from './components/ComparisonView';
import { HistoryPanel } from './components/HistoryPanel';
import { fileToGenerativePart, generateGameMap, base64ToFile } from './services/geminiService';
import { AspectRatio, GenerationConfig, GeneratedImage, LoadingState, HistoryItem } from './types';
import { MAP_STYLES, DEFAULT_PROMPT, DETAIL_LEVELS } from './constants';

const App: React.FC = () => {
  // State
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null);
  
  // Style Reference State
  const [styleRefFile, setStyleRefFile] = useState<File | null>(null);
  const [styleRefPreview, setStyleRefPreview] = useState<string | null>(null);
  const [styleRefBase64, setStyleRefBase64] = useState<string | null>(null);

  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // API Key State
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState<boolean>(false); // State to toggle visibility
  const [copySuccess, setCopySuccess] = useState<boolean>(false); // State for copy feedback
  
  // Check if env var exists (will be replaced at build time)
  const hasEnvKey = !!process.env.API_KEY;

  // Aspect Ratio Logic
  const [keepOriginalRatio, setKeepOriginalRatio] = useState<boolean>(true);
  const [detectedAspectRatio, setDetectedAspectRatio] = useState<AspectRatio | null>(null);

  // Style Preview Logic
  const [showStylePreview, setShowStylePreview] = useState<boolean>(false);

  // Config State
  const [config, setConfig] = useState<GenerationConfig>({
    prompt: DEFAULT_PROMPT,
    aspectRatio: AspectRatio.SQUARE,
    stylePreset: MAP_STYLES[0].id, // Default to "custom" (first item)
    detailLevel: 3, // Default to Medium (Standard RPG)
  });

  // Refs
  const promptInputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize Data
  useEffect(() => {
    // Load API Key
    if (hasEnvKey) {
        setApiKey(process.env.API_KEY as string);
    } else {
        const storedKey = localStorage.getItem('user_api_key');
        if (storedKey) {
            setApiKey(storedKey);
        }
    }

    // Load History (Limit to last 20 items to save localStorage space)
    try {
        const storedHistory = localStorage.getItem('map_forge_history');
        if (storedHistory) {
            setHistory(JSON.parse(storedHistory));
        }
    } catch (e) {
        console.error("Failed to load history", e);
    }
  }, [hasEnvKey]);

  const saveHistory = (newHistory: HistoryItem[]) => {
      // Limit to 20 items to prevent quota exceeded
      const limitedHistory = newHistory.slice(0, 20);
      setHistory(limitedHistory);
      try {
        localStorage.setItem('map_forge_history', JSON.stringify(limitedHistory));
      } catch (e) {
          console.error("Failed to save history (probably quota exceeded)", e);
          // If quota exceeded, try saving fewer items
          if (limitedHistory.length > 5) {
             localStorage.setItem('map_forge_history', JSON.stringify(limitedHistory.slice(0, 5)));
          }
      }
  };

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let val = e.target.value;
      // Auto-cleanup: remove "API_KEY=" prefix if user pasted full env line
      if (val.startsWith("API_KEY=")) {
        val = val.replace("API_KEY=", "").replace(/"/g, "").trim();
      }
      setApiKey(val);
      localStorage.setItem('user_api_key', val);
  };

  const handleCopyApiKey = () => {
      if (!apiKey) return;
      navigator.clipboard.writeText(apiKey);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
  };

  // Helper to detect aspect ratio
  const detectAndSetAspectRatio = (url: string) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;
      const ratio = w / h;
      
      const supportedRatios = [
        { id: AspectRatio.SQUARE, val: 1 },
        { id: AspectRatio.LANDSCAPE_16_9, val: 16/9 },
        { id: AspectRatio.LANDSCAPE_4_3, val: 4/3 },
        { id: AspectRatio.PORTRAIT_3_4, val: 3/4 },
        { id: AspectRatio.PORTRAIT_9_16, val: 9/16 },
      ];

      const closest = supportedRatios.reduce((prev, curr) => {
        return (Math.abs(curr.val - ratio) < Math.abs(prev.val - ratio) ? curr : prev);
      });

      setDetectedAspectRatio(closest.id);
    };
    img.src = url;
  };

  // Handle Image Upload
  const handleImageSelected = async (file: File) => {
    setOriginalFile(file);
    
    // Create local preview
    const objectUrl = URL.createObjectURL(file);
    setOriginalImagePreview(objectUrl);
    
    // Detect ratio
    detectAndSetAspectRatio(objectUrl);

    // Convert to base64 for API
    try {
        const base64 = await fileToGenerativePart(file);
        setOriginalImageBase64(base64);
        setErrorMessage(null);
    } catch (e) {
        setErrorMessage("处理图片文件失败。");
    }
  };

  const handleStyleRefSelected = async (file: File) => {
    setStyleRefFile(file);
    const objectUrl = URL.createObjectURL(file);
    setStyleRefPreview(objectUrl);
    
    try {
        const base64 = await fileToGenerativePart(file);
        setStyleRefBase64(base64);
    } catch (e) {
        setErrorMessage("处理风格参考图失败。");
    }
  };

  const handleClearImage = () => {
    setOriginalFile(null);
    setOriginalImagePreview(null);
    setOriginalImageBase64(null);
    setGeneratedImage(null);
    setDetectedAspectRatio(null);
  };

  const handleClearStyleRef = () => {
    setStyleRefFile(null);
    setStyleRefPreview(null);
    setStyleRefBase64(null);
  };

  // Handle Reset All
  const handleReset = () => {
    if (originalFile || generatedImage || config.prompt !== DEFAULT_PROMPT || styleRefFile) {
        if (!window.confirm("确定要重置所有设置并清空当前工作区吗？")) {
            return;
        }
    }
    
    handleClearImage();
    handleClearStyleRef();
    setConfig({
        prompt: DEFAULT_PROMPT,
        aspectRatio: AspectRatio.SQUARE,
        stylePreset: MAP_STYLES[0].id, // Reset to Custom
        detailLevel: 3,
    });
    setKeepOriginalRatio(true);
    setErrorMessage(null);
    setLoadingState('idle');
  };

  // Restore from History
  const handleRestoreHistory = (item: HistoryItem) => {
      if (window.confirm("要恢复此历史记录吗？当前未保存的工作将会丢失。")) {
          // 1. Restore Original Image
          // Reconstruct a File object from Base64 so UI components behave correctly
          const restoredFile = base64ToFile(item.originalImageBase64, "restored_original.png", "image/png");
          setOriginalFile(restoredFile);
          
          const objectUrl = URL.createObjectURL(restoredFile);
          setOriginalImagePreview(objectUrl);
          setOriginalImageBase64(item.originalImageBase64);
          
          detectAndSetAspectRatio(objectUrl);

          // 2. Restore Style Reference (if any)
          if (item.styleRefBase64) {
              const restoredStyleFile = base64ToFile(item.styleRefBase64, "restored_style.png", "image/png");
              setStyleRefFile(restoredStyleFile);
              setStyleRefPreview(URL.createObjectURL(restoredStyleFile));
              setStyleRefBase64(item.styleRefBase64);
          } else {
              handleClearStyleRef();
          }

          // 3. Restore Config
          setConfig(item.config);
          
          // If the historic aspect ratio doesn't match any detected one, we assume keepOriginalRatio was false or different
          // Ideally we'd store 'keepOriginalRatio' in history too, but for now, we just check if it matches standard
          setKeepOriginalRatio(false); // Explicitly use the config's ratio

          // 4. Restore Generated Image
          const imageUrl = `data:image/png;base64,${item.generatedImageBase64}`;
          setGeneratedImage({
              id: item.id,
              timestamp: item.timestamp,
              url: imageUrl,
              prompt: item.promptFull,
              base64Data: item.generatedImageBase64
          });

          setLoadingState('success');
          setErrorMessage(null);
      }
  };

  const handleDeleteHistoryItem = (id: string) => {
      if(window.confirm("确定删除这条记录吗？")) {
          const newHistory = history.filter(h => h.id !== id);
          saveHistory(newHistory);
      }
  };

  const handleClearHistory = () => {
      if(window.confirm("确定清空所有历史记录吗？")) {
          saveHistory([]);
      }
  };

  // Handle Generation
  const handleGenerate = async () => {
    if (!originalImageBase64 || !originalFile) {
      setErrorMessage("请先上传参考地图。");
      return;
    }

    setLoadingState('generating');
    setErrorMessage(null);

    try {
      // Construct the full prompt with style modifiers
      const selectedStyle = MAP_STYLES.find(s => s.id === config.stylePreset);
      const stylePrompt = selectedStyle ? selectedStyle.promptModifier : "";
      
      // Get detail level modifier
      const detailModifier = DETAIL_LEVELS[config.detailLevel] || "";

      // Combine user prompt with style modifier and detail level
      const userPrompt = config.prompt.trim() || "A game map texture";
      
      // Build the final prompt string
      let fullPrompt = userPrompt;
      if (stylePrompt) fullPrompt += `. ${stylePrompt}`;
      if (detailModifier) fullPrompt += `. ${detailModifier}`;
      
      const mimeType = originalFile.type;

      // Use the injected API key OR the user input key
      let activeKey = process.env.API_KEY || apiKey; 
      activeKey = activeKey ? activeKey.trim() : "";

      if (!activeKey) {
          setErrorMessage("系统错误：未找到 API Key。请在设置中输入。");
          setLoadingState('error');
          return; 
      }

      // Determine Ratio
      const finalAspectRatio = (keepOriginalRatio && detectedAspectRatio) 
        ? detectedAspectRatio 
        : config.aspectRatio;

      const base64Result = await generateGameMap(
        activeKey,
        originalImageBase64,
        mimeType,
        fullPrompt,
        finalAspectRatio,
        styleRefBase64 || undefined,
        styleRefFile?.type
      );

      const timestamp = Date.now();
      const newId = timestamp.toString();
      
      // Create a displayable URL from the result
      const imageUrl = `data:image/png;base64,${base64Result}`;
      
      // Add to History
      const newHistoryItem: HistoryItem = {
          id: newId,
          timestamp: timestamp,
          originalImageBase64: originalImageBase64,
          generatedImageBase64: base64Result,
          promptFull: fullPrompt,
          config: { ...config, aspectRatio: finalAspectRatio }, // Store the *used* aspect ratio
          styleRefBase64: styleRefBase64 || undefined
      };

      const newHistory = [newHistoryItem, ...history];
      saveHistory(newHistory);

      setGeneratedImage({
        id: newId,
        url: imageUrl,
        timestamp: timestamp,
        prompt: fullPrompt,
        base64Data: base64Result
      });
      
      setLoadingState('success');
    } catch (error: any) {
      console.error("Generation error:", error);
      let msg = error.message || "";
      if (msg.includes("API key not valid")) {
        msg = "API Key 无效。请检查是否有空格或复制错误。";
      }
      setErrorMessage("生成失败：" + msg);
      setLoadingState('error');
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage.url;
      link.download = `map-forge-${generatedImage.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 font-sans">
      <Header onToggleHistory={() => setShowHistory(!showHistory)} showHistory={showHistory} />

      <main className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Controls */}
        <aside className="w-80 flex-shrink-0 bg-zinc-900/50 border-r border-zinc-800 overflow-y-auto p-6 flex flex-col gap-6 z-10 backdrop-blur-sm custom-scrollbar">
          
          {/* API Key Input */}
           <div className="p-3 bg-zinc-800/50 border border-amber-900/30 rounded relative">
               <label className="text-xs text-amber-500 font-bold mb-2 flex justify-between items-center">
                   <span><i className="fa-solid fa-key mr-1"></i> API Key 设置</span>
                   {hasEnvKey && <span className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 border border-zinc-700">环境内置</span>}
               </label>
               <div className="relative">
                   <input 
                       type={showApiKey ? "text" : "password"}
                       placeholder={hasEnvKey ? "已配置环境变量" : "在此粘贴 Google Gemini API Key"}
                       className={`w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 pr-16 text-xs text-zinc-300 focus:border-amber-500 outline-none placeholder-zinc-600 ${hasEnvKey ? 'opacity-60 cursor-not-allowed' : ''}`}
                       value={apiKey}
                       onChange={handleApiKeyChange}
                       disabled={hasEnvKey}
                       readOnly={hasEnvKey}
                   />
                   <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
                        <button
                           onClick={handleCopyApiKey}
                           className="p-1.5 text-zinc-500 hover:text-amber-500 transition-colors focus:outline-none"
                           title="复制 Key"
                       >
                           <i className={`fa-solid ${copySuccess ? 'fa-check text-green-500' : 'fa-copy'}`}></i>
                       </button>
                       <button
                           onClick={() => setShowApiKey(!showApiKey)}
                           className="p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors focus:outline-none"
                           title={showApiKey ? "隐藏" : "显示"}
                       >
                           <i className={`fa-solid ${showApiKey ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                       </button>
                   </div>
               </div>
               {!hasEnvKey && (
                   <p className="text-[10px] text-zinc-500 mt-1">
                       Key 将自动保存在本地。
                       <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-amber-500/80 hover:text-amber-500 ml-1">
                           获取 Key
                       </a>
                   </p>
               )}
           </div>

          {/* Upload Section */}
          <div>
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider mb-3">1. 参考地图 (布局)</h3>
            <ImageUploader 
              onImageSelected={handleImageSelected} 
              currentImage={originalImagePreview} 
              onClear={handleClearImage}
            />
          </div>

           {/* Style Reference Upload Section (Optional) */}
           <div>
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider mb-3">2. 风格参考图 (可选)</h3>
            <ImageUploader 
              onImageSelected={handleStyleRefSelected} 
              currentImage={styleRefPreview} 
              onClear={handleClearStyleRef}
              heightClass="h-32"
              label="上传风格参考"
            />
            <p className="text-[10px] text-zinc-500 mt-1">如果不上传，将使用下方配置的风格。</p>
          </div>

          {/* Configuration */}
          <div className="flex flex-col gap-4">
             <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">3. 配置</h3>

              {/* Aspect Ratio Control */}
              <div className="p-3 bg-zinc-800/30 rounded border border-zinc-800">
                 <label className="text-xs text-zinc-500 mb-2 block">画面比例</label>
                 <div className="flex items-center gap-2 mb-3">
                    <input 
                        type="checkbox" 
                        id="keepRatio" 
                        checked={keepOriginalRatio}
                        onChange={(e) => setKeepOriginalRatio(e.target.checked)}
                        className="rounded bg-zinc-700 border-zinc-600 text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <label htmlFor="keepRatio" className="text-sm text-zinc-300 cursor-pointer select-none flex items-center">
                        保持原图比例
                        {detectedAspectRatio && (
                           <span className="text-amber-500/80 text-xs ml-1 font-mono">[{detectedAspectRatio}]</span>
                        )}
                    </label>
                 </div>

                 {!keepOriginalRatio && (
                    <select 
                        className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                        value={config.aspectRatio}
                        onChange={(e) => setConfig({...config, aspectRatio: e.target.value as AspectRatio})}
                    >
                        <option value={AspectRatio.SQUARE}>1:1 (正方形)</option>
                        <option value={AspectRatio.LANDSCAPE_16_9}>16:9 (宽屏)</option>
                        <option value={AspectRatio.LANDSCAPE_4_3}>4:3 (标准横屏)</option>
                        <option value={AspectRatio.PORTRAIT_3_4}>3:4 (标准竖屏)</option>
                        <option value={AspectRatio.PORTRAIT_9_16}>9:16 (手机竖屏)</option>
                    </select>
                 )}
              </div>
             
             {/* Style Presets */}
             <div>
                <div className="flex justify-between items-center mb-1">
                     <label className="text-xs text-zinc-500">风格预设</label>
                     <button 
                        onClick={() => setShowStylePreview(!showStylePreview)}
                        className={`text-xs px-2 py-0.5 rounded hover:bg-zinc-800 transition-colors ${showStylePreview ? 'text-amber-500' : 'text-zinc-500'}`}
                        title="显示风格预览"
                     >
                        <i className={`fa-regular ${showStylePreview ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                     </button>
                </div>
                
                <select 
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  value={config.stylePreset}
                  onChange={(e) => setConfig({...config, stylePreset: e.target.value})}
                >
                  {MAP_STYLES.map(style => (
                    <option key={style.id} value={style.id}>{style.name}</option>
                  ))}
                </select>
                
                {showStylePreview && (
                    <div className="mt-2 rounded-md overflow-hidden border border-zinc-700">
                        <img 
                            src={MAP_STYLES.find(s => s.id === config.stylePreset)?.previewUrl} 
                            alt="Style Preview" 
                            className="w-full h-24 object-cover opacity-80 hover:opacity-100 transition-opacity"
                        />
                    </div>
                )}

                <p className="text-[10px] text-zinc-500 mt-1 min-h-[2.5em]">
                    {MAP_STYLES.find(s => s.id === config.stylePreset)?.description}
                </p>
             </div>

             {/* Detail Level Slider */}
             <div className="p-3 bg-zinc-800/30 rounded border border-zinc-800">
                <div className="flex justify-between items-center mb-2">
                    <label className="text-xs text-zinc-500">细节程度 (LOD)</label>
                    <span className="text-xs text-amber-500 font-mono font-bold">{config.detailLevel} / 5</span>
                </div>
                <input 
                    type="range" 
                    min="1" 
                    max="5" 
                    step="1"
                    value={config.detailLevel}
                    onChange={(e) => setConfig({...config, detailLevel: parseInt(e.target.value)})}
                    className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                    <span>简约抽象</span>
                    <span>标准</span>
                    <span>8K 超精细</span>
                </div>
             </div>

             {/* User Prompt */}
             <div>
                <label className="text-xs text-zinc-500 mb-1 block">自定义提示词</label>
                <textarea
                    ref={promptInputRef}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm text-zinc-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none h-24 placeholder-zinc-600"
                    placeholder="描述具体的地图细节..."
                    value={config.prompt}
                    onChange={(e) => setConfig({...config, prompt: e.target.value})}
                />
             </div>
          </div>

          <div className="mt-auto pt-6 border-t border-zinc-800">
            <Button 
                onClick={handleGenerate} 
                disabled={!originalImageBase64 || loadingState === 'generating'}
                isLoading={loadingState === 'generating'}
                className="w-full mb-3"
                size="lg"
                icon="fa-solid fa-hammer"
            >
                {loadingState === 'generating' ? "正在生成..." : "生成地图"}
            </Button>

            <Button 
                variant="ghost" 
                onClick={handleReset} 
                className="w-full text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                size="sm"
                icon="fa-solid fa-rotate-right"
            >
                重置所有
            </Button>
            
            {errorMessage && (
                <div className="mt-3 p-3 bg-red-900/20 border border-red-800/50 rounded text-xs text-red-300 break-words">
                    <i className="fa-solid fa-triangle-exclamation mr-1"></i> {errorMessage}
                </div>
            )}
          </div>
        </aside>

        {/* Main Canvas Area */}
        <div className="flex-1 bg-zinc-950 p-6 flex flex-col h-full overflow-hidden">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-zinc-100">工作区</h2>
                {generatedImage && (
                    <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={handleDownload}
                        icon="fa-solid fa-download"
                    >
                        下载 PNG
                    </Button>
                )}
            </div>

            <ComparisonView 
                originalImage={originalImagePreview} 
                generatedImage={generatedImage}
                isGenerating={loadingState === 'generating'}
            />
            
            <div className="mt-4 p-3 bg-zinc-900/50 border border-zinc-800 rounded text-xs text-zinc-500 flex items-center justify-between">
                <span><i className="fa-solid fa-circle-info mr-2"></i>AI 将根据构图、风格参考和提示词重绘。</span>
            </div>
        </div>

        {/* History Panel */}
        <HistoryPanel 
          isOpen={showHistory}
          history={history}
          onRestore={handleRestoreHistory}
          onDelete={handleDeleteHistoryItem}
          onClear={handleClearHistory}
          currentId={generatedImage?.id}
        />
      </main>
    </div>
  );
};

export default App;
