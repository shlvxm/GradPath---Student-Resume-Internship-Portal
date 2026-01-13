
import React, { useState } from 'react';
import { InternshipLink } from '../types';
import { ExternalLink, Search, Sparkles, Code, PieChart, Palette, Globe, Megaphone, ArrowUpRight } from 'lucide-react';

export const InternshipListings: React.FC = () => {
  const [activeCat, setActiveCat] = useState('All');
  
  const opportunities: InternshipLink[] = [
    { title: 'Software Engineering Intern', company: 'Google', category: 'Web Development', link: 'https://www.google.com/about/careers/applications/students/' },
    { title: 'Product Design Internship', company: 'Meta', category: 'Design', link: 'https://www.metacareers.com/students/' },
    { title: 'Data Analyst Summer Intern', company: 'Microsoft', category: 'Data Science', link: 'https://careers.microsoft.com/students/us/en' },
    { title: 'Marketing Operations Intern', company: 'HubSpot', category: 'Marketing', link: 'https://www.hubspot.com/careers/students' },
    { title: 'Frontend Developer (React)', company: 'Vercel', category: 'Web Development', link: 'https://vercel.com/careers' },
    { title: 'UX Research Intern', company: 'Airbnb', category: 'Design', link: 'https://careers.airbnb.com/university-graduates-interns/' },
    { title: 'AI Research Assistant', company: 'OpenAI', category: 'Data Science', link: 'https://openai.com/careers' },
    { title: 'Growth Marketing Intern', company: 'Canva', category: 'Marketing', link: 'https://www.canva.com/careers/' },
    { title: 'Machine Learning Internship', company: 'NVIDIA', category: 'Data Science', link: 'https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/' },
    { title: 'Back-end Intern (Go/Node)', company: 'Cloudflare', category: 'Web Development', link: 'https://www.cloudflare.com/careers/students/' },
  ];

  const categories = [
    { id: 'All', icon: Globe, color: 'indigo' },
    { id: 'Web Development', icon: Code, color: 'emerald' },
    { id: 'Data Science', icon: PieChart, color: 'amber' },
    { id: 'Design', icon: Palette, color: 'pink' },
    { id: 'Marketing', icon: Megaphone, color: 'rose' }
  ];

  const filtered = activeCat === 'All' ? opportunities : opportunities.filter(o => o.category === activeCat);

  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-white tracking-tighter">Opportunity Portal</h2>
        <p className="text-slate-500 max-w-xl mx-auto text-lg leading-relaxed">Hand-picked openings at elite organizations. Your journey starts with a single high-quality application.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all border ${
              activeCat === cat.id 
              ? `bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-600/20` 
              : 'bg-slate-900 border-white/5 text-slate-500 hover:border-white/10 hover:text-white'
            }`}
          >
            <cat.icon className={`w-4 h-4 ${activeCat === cat.id ? 'text-white' : `text-slate-600`}`} />
            {cat.id}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
        {filtered.map((op, i) => (
          <a 
            key={i} 
            href={op.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="group bg-slate-900/50 p-8 rounded-[2.5rem] border border-white/5 shadow-2xl hover:border-indigo-500/50 hover:bg-slate-900 transition-all duration-500 relative overflow-hidden glass"
          >
            {/* Corner Icon */}
            <div className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 text-slate-600 group-hover:bg-indigo-600 group-hover:text-white transition-all transform group-hover:rotate-12">
               <ArrowUpRight className="w-5 h-5" />
            </div>

            <div className="space-y-4">
              <span className={`inline-block text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-white/10 text-slate-400 group-hover:border-indigo-500/30 group-hover:text-indigo-400 transition-colors`}>
                {op.category}
              </span>
              <div className="space-y-1">
                <h3 className="font-black text-white text-xl tracking-tight group-hover:text-indigo-400 transition-colors leading-tight">{op.title}</h3>
                <p className="text-slate-500 font-bold text-lg">{op.company}</p>
              </div>
            </div>
            
            <div className="mt-8 flex items-center gap-2 text-[10px] text-slate-600 font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500/50" />
              Verified External Listing
            </div>
          </a>
        ))}
      </div>

      <div className="bg-indigo-600/5 border border-indigo-500/10 p-6 rounded-[2rem] flex gap-5 items-center glass">
        <div className="bg-indigo-500/10 p-4 rounded-2xl text-indigo-400 border border-indigo-500/20">
          <Search className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-black text-white text-sm uppercase tracking-widest">Protocol Check</h4>
          <p className="text-slate-400 text-xs mt-1 leading-relaxed max-w-2xl">
            Always verify listings on the company's official careers subdomain. Never share sensitive personal data or financial information during the initial screening process.
          </p>
        </div>
      </div>
    </div>
  );
};
