
import React from 'react';
import * as LucideIcons from 'lucide-react';
import { Tool } from '../types';

interface ToolCardProps {
  tool: Tool;
  onClick: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onClick }) => {
  const Icon = (LucideIcons as any)[tool.icon] || LucideIcons.Wrench;

  const categoryColors = {
    AI: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    Text: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Dev: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    Math: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    Design: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  };

  return (
    <button
      onClick={onClick}
      className="group p-8 bg-slate-900/50 border border-white/5 rounded-[2.5rem] text-left hover:border-indigo-500/40 hover:bg-slate-900 transition-all duration-500 relative overflow-hidden glass shadow-2xl"
    >
      <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
        <LucideIcons.ArrowUpRight className="w-5 h-5 text-indigo-500" />
      </div>
      
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 ${categoryColors[tool.category]} border shadow-xl`}>
        <Icon className="w-7 h-7" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <h3 className="font-black text-white group-hover:text-indigo-400 transition-colors tracking-tight text-lg">{tool.name}</h3>
          {tool.isAI && (
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 font-black uppercase tracking-widest border border-indigo-500/30">AI</span>
          )}
        </div>
        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed font-medium">
          {tool.description}
        </p>
      </div>
      
      <div className="mt-8 pt-6 border-t border-white/5">
        <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border ${categoryColors[tool.category]}`}>
          {tool.category}
        </span>
      </div>
    </button>
  );
};
