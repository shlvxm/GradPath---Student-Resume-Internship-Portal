
import React, { useState, useEffect } from 'react';
import { InternshipApplication, ApplicationStatus } from '../types';
import { Plus, Search, Calendar, Building, Trash2, CheckCircle2, Clock, XCircle, UserCheck, BarChart3, ChevronDown, MoreVertical } from 'lucide-react';

export const InternshipTracker: React.FC = () => {
  const [apps, setApps] = useState<InternshipApplication[]>(() => {
    const saved = localStorage.getItem('intern-apps');
    return saved ? JSON.parse(saved) : [];
  });

  const [isAdding, setIsAdding] = useState(false);
  const [newApp, setNewApp] = useState<Partial<InternshipApplication>>({
    company: '', role: '', platform: '', status: 'Applied', date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    localStorage.setItem('intern-apps', JSON.stringify(apps));
  }, [apps]);

  const handleAdd = () => {
    if (newApp.company && newApp.role) {
      const app: InternshipApplication = {
        id: Date.now().toString(),
        company: newApp.company!,
        role: newApp.role!,
        platform: newApp.platform || 'N/A',
        date: newApp.date || new Date().toISOString().split('T')[0],
        status: (newApp.status as ApplicationStatus) || 'Applied',
        notes: newApp.notes
      };
      setApps([app, ...apps]);
      setIsAdding(false);
      setNewApp({ company: '', role: '', platform: '', status: 'Applied', date: new Date().toISOString().split('T')[0] });
    }
  };

  const deleteApp = (id: string) => setApps(apps.filter(a => a.id !== id));
  const updateStatus = (id: string, status: ApplicationStatus) => setApps(apps.map(a => a.id === id ? { ...a, status } : a));

  const stats = [
    { label: 'Total Logs', val: apps.length, color: 'indigo', icon: BarChart3 },
    { label: 'Active Interviews', val: apps.filter(a => a.status === 'Interview').length, color: 'amber', icon: Clock },
    { label: 'Offers Secured', val: apps.filter(a => a.status === 'Selected').length, color: 'emerald', icon: UserCheck },
    { label: 'Pending Response', val: apps.filter(a => a.status === 'Applied').length, color: 'slate', icon: Search }
  ];

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      {/* Header & Quick Stats */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-white tracking-tighter">Application Nexus</h2>
          <p className="text-slate-500 font-medium">Track your professional outreach and response pipeline.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-2xl font-black uppercase text-[11px] tracking-widest hover:bg-slate-200 transition-all shadow-xl shadow-white/5"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Log New Entry
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-slate-900 p-5 rounded-3xl border border-white/5 glass relative overflow-hidden group">
             <div className={`absolute top-0 left-0 w-1 h-full bg-${s.color}-500 opacity-50`}></div>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                <s.icon className={`w-3 h-3 text-${s.color}-400`} />
                {s.label}
             </p>
             <p className="text-3xl font-black text-white group-hover:translate-x-1 transition-transform">{s.val}</p>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-6 animate-in fade-in slide-in-from-top-4 glass">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-white uppercase text-xs tracking-[0.3em]">Configure Entry</h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-white transition-colors"><XCircle className="w-5 h-5"/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Company</label>
              <input placeholder="E.g. NVIDIA" className="w-full bg-slate-950 p-3 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/50" value={newApp.company} onChange={e => setNewApp({...newApp, company: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Job Title</label>
              <input placeholder="E.g. ML Intern" className="w-full bg-slate-950 p-3 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/50" value={newApp.role} onChange={e => setNewApp({...newApp, role: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Platform</label>
              <input placeholder="E.g. LinkedIn" className="w-full bg-slate-950 p-3 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/50" value={newApp.platform} onChange={e => setNewApp({...newApp, platform: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Date</label>
              <input type="date" className="w-full bg-slate-950 p-3 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/50" value={newApp.date} onChange={e => setNewApp({...newApp, date: e.target.value})} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Status</label>
              <select className="w-full bg-slate-950 p-3 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/50" value={newApp.status} onChange={e => setNewApp({...newApp, status: e.target.value as ApplicationStatus})}>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="md:col-span-1 flex items-end">
              <button onClick={handleAdd} className="w-full bg-indigo-600 text-white font-black uppercase text-[10px] tracking-[0.2em] h-[52px] rounded-2xl hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20">Commit Entry</button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-4 pb-20">
        {apps.length > 0 ? apps.map((app) => (
          <div key={app.id} className="bg-slate-900 p-6 rounded-[2rem] border border-white/5 shadow-xl hover:border-white/10 transition-all group glass">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:scale-105 transition-transform duration-300">
                  <Building className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-black text-white text-lg tracking-tight leading-none mb-1">{app.role}</h4>
                  <p className="text-slate-500 font-bold text-sm flex items-center gap-2">
                    {app.company} 
                    <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                    <span className="text-[10px] uppercase tracking-widest font-black text-indigo-400/70">{app.platform}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold font-mono">
                  <Calendar className="w-4 h-4 text-slate-700" />
                  {app.date}
                </div>
                
                <div className="relative group/status">
                  <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 cursor-pointer transition-all ${
                    app.status === 'Applied' ? 'bg-slate-950 border-white/5 text-slate-400' :
                    app.status === 'Interview' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                    app.status === 'Selected' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                    'bg-red-500/10 border-red-500/20 text-red-500'
                  }`}>
                    {app.status === 'Selected' ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                     app.status === 'Interview' ? <Clock className="w-3.5 h-3.5" /> :
                     app.status === 'Applied' ? <Search className="w-3.5 h-3.5" /> :
                     <XCircle className="w-3.5 h-3.5" />}
                    {app.status}
                    <ChevronDown className="w-3 h-3 ml-1 opacity-50" />
                  </div>
                  <div className="absolute top-full mt-2 right-0 bg-slate-900 border border-white/10 shadow-2xl rounded-2xl p-2 z-20 hidden group-hover/status:block animate-in fade-in zoom-in-95 w-36 glass">
                    {['Applied', 'Interview', 'Selected', 'Rejected'].map(st => (
                      <button 
                        key={st}
                        onClick={() => updateStatus(app.id, st as ApplicationStatus)}
                        className={`w-full text-left p-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${app.status === st ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                   <button onClick={() => deleteApp(app.id)} className="p-3 text-slate-600 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-24 bg-slate-900/50 border-2 border-dashed border-white/5 rounded-[3rem] glass">
            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 opacity-30">
               <Search className="w-10 h-10 text-white" />
            </div>
            <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-xs">Awaiting Entry Pipeline</p>
          </div>
        )}
      </div>
    </div>
  );
};
