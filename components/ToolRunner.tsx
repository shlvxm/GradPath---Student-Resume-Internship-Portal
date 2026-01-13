
import React, { useState } from 'react';
import { X, Play, Loader2, Copy, Check, Zap } from 'lucide-react';
import { Tool } from '../types';
import { runAITool } from '../services/geminiService';

interface ToolRunnerProps {
  tool: Tool;
  onClose: () => void;
}

export const ToolRunner: React.FC<ToolRunnerProps> = ({ tool, onClose }) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRun = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      if (tool.isAI) {
        const prompt = Object.entries(formData).map(([k, v]) => `${k}: ${v}`).join('\n');
        const instruction = `You are a professional ${tool.name}. Your task is: ${tool.description}. Provide accurate, helpful, and concise output.`;
        const aiOutput = await runAITool(prompt, instruction);
        setResult(aiOutput);
      } else {
        const output = executeStaticTool(tool.id, formData);
        setResult(output);
      }
    } catch (err) {
      setResult("Execution failed. Check your API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-3xl bg-slate-900 border border-white/10 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,1)] overflow-hidden animate-in zoom-in-95 duration-500 glass">
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h3 className="font-black text-white text-xl tracking-tight leading-none mb-1">{tool.name}</h3>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">{tool.category} Protocol</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-10 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-8">
            <div className="grid gap-8">
              {tool.inputs.map((input) => (
                <div key={input.key} className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-1">{input.label}</label>
                  {input.type === 'textarea' ? (
                    <textarea
                      className="w-full bg-slate-950 border border-white/5 rounded-2xl p-5 text-white focus:ring-4 focus:ring-indigo-500/20 outline-none transition-all h-40 placeholder:text-slate-700 leading-relaxed font-medium"
                      placeholder={input.placeholder}
                      onChange={(e) => setFormData({ ...formData, [input.key]: e.target.value })}
                    />
                  ) : input.type === 'select' ? (
                    <select 
                      className="w-full bg-slate-950 border border-white/5 rounded-2xl p-5 text-white focus:ring-4 focus:ring-indigo-500/20 outline-none appearance-none"
                      onChange={(e) => setFormData({ ...formData, [input.key]: e.target.value })}
                    >
                      {input.options?.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={input.type}
                      className="w-full bg-slate-950 border border-white/5 rounded-2xl p-5 text-white focus:ring-4 focus:ring-indigo-500/20 outline-none placeholder:text-slate-700 font-medium"
                      placeholder={input.placeholder}
                      onChange={(e) => setFormData({ ...formData, [input.key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleRun}
              disabled={isLoading}
              className="w-full bg-white text-black font-black uppercase tracking-[0.2em] text-[11px] py-5 rounded-2xl flex items-center justify-center gap-4 hover:bg-slate-200 disabled:bg-slate-800 disabled:text-slate-600 transition-all shadow-2xl"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isLoading ? 'Executing Logic Pipeline...' : 'Execute Module'}</span>
            </button>

            {result && (
              <div className="mt-12 space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Module Output</span>
                  <button onClick={copyToClipboard} className="flex items-center gap-2 text-[10px] text-indigo-400 font-black uppercase tracking-widest hover:text-indigo-300 transition-colors">
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Buffer Cleared' : 'Sync to Clipboard'}
                  </button>
                </div>
                <div className="bg-slate-950 border border-white/5 rounded-[2rem] p-8 text-slate-300 leading-relaxed font-mono text-xs whitespace-pre-wrap shadow-inner">
                  {result}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Static Logic Implementation
function executeStaticTool(id: string, data: Record<string, any>): string {
  switch (id) {
    case 'word-counter':
      const text = data.text || '';
      return `Words: ${text.split(/\s+/).filter(Boolean).length}\nCharacters: ${text.length}\nReading Time: ~${Math.ceil(text.length/1000)} min`;
    case 'lorem-ipsum':
      return Array(parseInt(data.text || '1')).fill("Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.").join('\n\n');
    case 'password-gen':
      const len = parseInt(data.text || '16');
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
      return Array(len).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
    case 'bmi-calc':
      const w = parseFloat(data.weight);
      const h = parseFloat(data.height) / 100;
      if (!w || !h) return "Invalid input";
      const bmi = (w / (h * h)).toFixed(1);
      return `Your BMI: ${bmi}`;
    default:
      return "Output logic not yet implemented.";
  }
}
