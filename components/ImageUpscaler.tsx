
import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Download, Loader2, AlertCircle, Trash2, Key } from 'lucide-react';
import { enhanceImage } from '../services/geminiService';

export const ImageUpscaler: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceMime, setSourceMime] = useState<string>('');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (PNG, JPG, etc)');
        return;
      }
      setSourceMime(file.type);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImage(event.target?.result as string);
        setResultImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processEnhancement = async () => {
    if (!sourceImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Access aistudio from window with casting to avoid global declaration modifier conflicts.
      // Guidelines specify that window.aistudio is pre-configured and valid.
      const aistudio = (window as any).aistudio;
      const hasKey = await aistudio.hasSelectedApiKey();
      if (!hasKey) {
        alert("4K Enhancement requires a high-tier API key from your own paid project. Please select one now.");
        await aistudio.openSelectKey();
        // Proceeding assuming key selection was successful as per guidelines.
      }

      const base64 = sourceImage.split(',')[1];
      const enhanced = await enhanceImage(base64, sourceMime);
      setResultImage(enhanced);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("entity was not found")) {
        setError("API Key Error: Please re-select your key using a paid GCP project.");
        await (window as any).aistudio.openSelectKey();
      } else {
        setError(err.message || 'Failed to enhance image. Ensure you have selected a valid paid API key.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `enhanced_4k_media.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clear = () => {
    setSourceImage(null);
    setResultImage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {!sourceImage ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-800 bg-slate-900/50 rounded-3xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all group"
        >
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload className="w-10 h-10 text-indigo-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload Media to Enhance</h3>
          <p className="text-slate-500 max-w-sm">
            Drag and drop your photos here or click to browse. Supported formats: JPG, PNG, WebP.
          </p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Source */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Original Image</span>
                <button onClick={clear} className="text-slate-500 hover:text-red-400 p-1 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-square bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
                <img src={sourceImage} alt="Original" className="w-full h-full object-contain" />
              </div>
            </div>

            {/* Result */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-purple-500 uppercase tracking-widest">4K AI Enhanced</span>
              <div className="aspect-square bg-slate-800 rounded-2xl overflow-hidden border border-purple-500/30 relative flex items-center justify-center">
                {resultImage ? (
                  <img src={resultImage} alt="Enhanced" className="w-full h-full object-contain animate-in zoom-in-95 duration-700" />
                ) : isProcessing ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <div className="w-24 h-24 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                      <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-purple-400 animate-pulse" />
                    </div>
                    <div className="text-center">
                      <p className="text-purple-400 font-bold">Upscaling to 4K...</p>
                      <p className="text-slate-500 text-[10px] uppercase mt-1">Deep Learning Analysis in progress</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center opacity-20">
                    <ImageIcon className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">Waiting for processing</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            {!resultImage ? (
              <button
                onClick={processEnhancement}
                disabled={isProcessing}
                className="flex-grow bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-800 disabled:to-slate-800 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-500/10 group"
              >
                {isProcessing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                )}
                <span>Enhance to 4K Quality</span>
              </button>
            ) : (
              <button
                onClick={downloadResult}
                className="flex-grow bg-green-600 hover:bg-green-500 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-green-500/10"
              >
                <Download className="w-5 h-5" />
                <span>Download 4K Media</span>
              </button>
            )}
            
            <button
              onClick={() => (window as any).aistudio.openSelectKey()}
              className="flex items-center justify-center gap-2 px-6 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-2xl border border-slate-700 transition-all"
            >
              <Key className="w-4 h-4" />
              <span className="text-xs">Select API Key</span>
            </button>
          </div>

          <div className="p-4 bg-indigo-500/5 rounded-xl border border-indigo-500/10 flex gap-3">
            <Key className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-400 leading-relaxed">
              <p className="font-bold text-slate-200 mb-1">Key Requirement for 4K Enhancement</p>
              Enhancing media to 4K resolution requires a high-throughput API key from a paid GCP project. 
              Please ensure your project has billing enabled at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-indigo-400 underline">ai.google.dev/gemini-api/docs/billing</a>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
