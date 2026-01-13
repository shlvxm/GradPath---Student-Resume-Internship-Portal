
import React, { useState } from 'react';
import { ToolCard } from './ToolCard';
import { ToolRunner } from './ToolRunner';
import { tools } from '../config/tools';
import { Tool } from '../types';
import { Sparkles, Wrench } from 'lucide-react';

export const AIToolsDashboard: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool | null>(null);

  return (
    <div className="space-y-16 max-w-6xl mx-auto pb-20">
      {/* Header */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-3 px-6 py-2 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-indigo-500/20 shadow-2xl glass">
          <Sparkles className="w-4 h-4 animate-pulse" />
          Intelligence Systems Active
        </div>
        <h2 className="text-5xl font-black text-white tracking-tighter leading-tight">Neural Utility Lab</h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed font-medium">
          Leverage high-performance AI modules to automate workflow and synthesize complex information.
        </p>
      </div>

      {/* Grid: AI Tools */}
      <section className="space-y-10">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5 shadow-xl">
              <Wrench className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">Logic & Text Modules</h3>
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 border-b border-white/5 pb-1">
            Gemini Core Integration
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool) => (
            <ToolCard 
              key={tool.id} 
              tool={tool} 
              onClick={() => setActiveTool(tool)} 
            />
          ))}
        </div>
      </section>

      {/* Tool Modal Runner */}
      {activeTool && (
        <ToolRunner 
          tool={activeTool} 
          onClose={() => setActiveTool(null)} 
        />
      )}
    </div>
  );
};
