
import React, { useState, useEffect } from 'react';
import { ResumeData, ResumeVersion } from '../types';
import { polishResumeContent } from '../services/geminiService';
import { ResumeIntelligencePanel } from './ResumeIntelligencePanel';
import { 
  Plus, 
  Trash2, 
  Download, 
  Sparkles, 
  Loader2, 
  Mail, 
  Phone, 
  Linkedin, 
  Github, 
  History, 
  Save, 
  X, 
  Camera, 
  MoreVertical, 
  Zap, 
  AlertTriangle, 
  Layout as LayoutIcon, 
  Palette, 
  FileText, 
  Check, 
  Code
} from 'lucide-react';

type ResumeTemplateId = 'modern' | 'classic' | 'sidebar';

const INITIAL_STATE: ResumeData = {
  personal: { name: '', email: '', phone: '', linkedin: '', github: '', location: '' },
  objective: '',
  education: [],
  skills: [],
  experience: [],
  projects: [],
  certifications: []
};

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const ResumeBuilder: React.FC = () => {
  const [data, setData] = useState<ResumeData>(() => {
    const saved = localStorage.getItem('resume-data');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [versions, setVersions] = useState<ResumeVersion[]>(() => {
    const saved = localStorage.getItem('resume-versions');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTemplate, setActiveTemplate] = useState<ResumeTemplateId>(() => {
    return (localStorage.getItem('resume-template') as ResumeTemplateId) || 'modern';
  });

  const [isPolishing, setIsPolishing] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showIntelligence, setShowIntelligence] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<ResumeTemplateId | null>(null);
  const [versionName, setVersionName] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  useEffect(() => {
    localStorage.setItem('resume-data', JSON.stringify(data));
    if (versions.length > 0) {
      const latestSnapshot = JSON.stringify(versions[0].data);
      const currentWork = JSON.stringify(data);
      setIsDirty(latestSnapshot !== currentWork);
    } else {
      setIsDirty(JSON.stringify(data) !== JSON.stringify(INITIAL_STATE));
    }
  }, [data, versions]);

  useEffect(() => {
    localStorage.setItem('resume-versions', JSON.stringify(versions));
  }, [versions]);

  useEffect(() => {
    localStorage.setItem('resume-template', activeTemplate);
  }, [activeTemplate]);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const saveCurrentVersion = () => {
    const name = versionName.trim() || `Snapshot ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const newVersion: ResumeVersion = {
      id: Date.now().toString(),
      name,
      timestamp: Date.now(),
      data: JSON.parse(JSON.stringify(data))
    };
    setVersions([newVersion, ...versions]);
    setVersionName('');
    setIsDirty(false);
    showToast(`Archived state: ${name}`);
  };

  const loadVersion = (version: ResumeVersion) => {
    if (confirm(`Load archival state "${version.name}"? This will overwrite your current workspace.`)) {
      setData(JSON.parse(JSON.stringify(version.data)));
      setShowHistory(false);
      showToast(`Restored: ${version.name}`, 'info');
    }
  };

  const handleGeneratePDF = async () => {
    const element = document.getElementById('resume-preview-content');
    if (!element) return;
    
    setIsGeneratingPDF(true);
    showToast('Synthesizing PDF Document...', 'info');
    
    try {
      // Cloning the element to modify it for PDF generation without affecting live UI
      const clone = element.cloneNode(true) as HTMLElement;
      clone.style.width = '800px';
      clone.style.height = 'auto';
      clone.style.position = 'fixed';
      clone.style.top = '-9999px';
      clone.style.left = '-9999px';
      clone.style.backgroundColor = 'white';
      clone.style.color = 'black';
      document.body.appendChild(clone);

      // Validate dimensions before passing to library
      const rect = element.getBoundingClientRect();
      if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height) || rect.width === 0) {
        throw new Error("Unable to calculate valid layout dimensions for PDF export.");
      }

      const opt = {
        margin: 0.5,
        filename: `Resume-${(data.personal.name || 'Professional').replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true, 
          letterRendering: true,
          scrollY: 0,
          scrollX: 0
        },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };
      
      // @ts-ignore
      await html2pdf().set(opt).from(clone).save();
      
      document.body.removeChild(clone);
      showToast('PDF Exported Successfully');
    } catch (error: any) {
      console.error('PDF Error:', error);
      showToast(error.message || 'PDF export failed. Using browser print instead.', 'info');
      window.print();
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const addEducation = () => setData({...data, education: [...data.education, { institution: '', degree: '', period: '', score: '' }]});
  const addExperience = () => setData({...data, experience: [...data.experience, { role: '', company: '', period: '', description: '' }]});
  const addProject = () => setData({...data, projects: [...data.projects, { title: '', tech: '', link: '', description: '' }]});
  
  const handleAIImprove = async (key: string, content: string, type: 'objective' | 'description') => {
    if (!content.trim()) return;
    setIsPolishing(key);
    try {
      const improved = await polishResumeContent(content, type);
      if (key === 'objective') {
        setData({ ...data, objective: improved });
      } else if (key.startsWith('exp-')) {
        const idx = parseInt(key.split('-')[1]);
        const newExp = [...data.experience];
        newExp[idx].description = improved;
        setData({ ...data, experience: newExp });
      } else if (key.startsWith('proj-')) {
        const idx = parseInt(key.split('-')[1]);
        const newProj = [...data.projects];
        newProj[idx].description = improved;
        setData({ ...data, projects: newProj });
      }
      showToast('AI Synthesis Applied');
    } catch (err) {
      showToast('Neural link failed', 'info');
    } finally {
      setIsPolishing(null);
    }
  };

  const applyTemplate = () => {
    if (pendingTemplate) {
      setActiveTemplate(pendingTemplate);
      setShowTemplateModal(false);
      setPendingTemplate(null);
      showToast(`Applied ${pendingTemplate.charAt(0).toUpperCase() + pendingTemplate.slice(1)} layout`);
    }
  };

  const ModernTemplate = () => (
    <div className="text-black bg-white p-6 md:p-10 min-h-full" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="text-center border-b-2 border-slate-900 pb-8 mb-8">
        <h1 className="text-2xl md:text-3xl font-black uppercase text-slate-900 tracking-tight">{data.personal.name || 'FULL NAME'}</h1>
        <p className="text-[10px] md:text-[11px] font-bold text-slate-600 mt-2 flex flex-wrap justify-center gap-x-3">
          {data.personal.email && <span>{data.personal.email}</span>}
          {data.personal.phone && <span>• {data.personal.phone}</span>}
          {data.personal.location && <span>• {data.personal.location}</span>}
        </p>
        <p className="text-[9px] md:text-[10px] font-black text-indigo-700 mt-1 flex flex-wrap justify-center gap-x-3 uppercase">
          {data.personal.linkedin && <span>{data.personal.linkedin}</span>}
          {data.personal.github && <span>{data.personal.github}</span>}
        </p>
      </div>
      <div className="space-y-6 md:space-y-8">
        {data.objective && (
          <section>
            <h3 className="text-[12px] font-black border-b border-slate-200 pb-1 mb-3 uppercase text-slate-900">Career Vision</h3>
            <p className="text-[12px] leading-relaxed text-slate-700 font-medium">{data.objective}</p>
          </section>
        )}
        {data.skills.length > 0 && data.skills[0] !== '' && (
          <section>
            <h3 className="text-[12px] font-black border-b border-slate-200 pb-1 mb-3 uppercase text-slate-900">Technical Expertise</h3>
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              {data.skills.map((s, i) => (
                <span key={i} className="text-[11px] font-bold text-slate-700">{s}{i < data.skills.length - 1 ? ',' : ''}</span>
              ))}
            </div>
          </section>
        )}
        {data.education.length > 0 && (
          <section>
            <h3 className="text-[12px] font-black border-b border-slate-200 pb-1 mb-4 uppercase text-slate-900">Education</h3>
            <div className="space-y-4">
              {data.education.map((edu, i) => (
                <div key={i} className="flex flex-col md:flex-row justify-between items-start">
                  <div><p className="text-[13px] font-black text-slate-900">{edu.institution}</p><p className="text-[12px] font-bold italic text-slate-600">{edu.degree}</p></div>
                  <div className="text-left md:text-right mt-1 md:mt-0"><p className="text-[11px] font-black uppercase">{edu.period}</p>{edu.score && <p className="text-[10px] text-indigo-700 font-bold">GPA: {edu.score}</p>}</div>
                </div>
              ))}
            </div>
          </section>
        )}
        {data.experience.length > 0 && (
          <section>
            <h3 className="text-[12px] font-black border-b border-slate-200 pb-1 mb-4 uppercase text-slate-900">Professional History</h3>
            <div className="space-y-6">
              {data.experience.map((exp, i) => (
                <div key={i} className="page-break-inside-avoid">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-1">
                    <div><p className="text-[13px] font-black text-slate-900">{exp.role}</p><p className="text-[12px] font-bold text-slate-500">{exp.company}</p></div>
                    <p className="text-[11px] font-black uppercase mt-1 md:mt-0">{exp.period}</p>
                  </div>
                  <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed font-medium">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {data.projects.length > 0 && (
          <section>
            <h3 className="text-[12px] font-black border-b border-slate-200 pb-1 mb-4 uppercase text-slate-900">Projects</h3>
            <div className="space-y-6">
              {data.projects.map((proj, i) => (
                <div key={i} className="page-break-inside-avoid">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-1">
                    <div>
                      <p className="text-[13px] font-black text-slate-900">{proj.title}</p>
                      <p className="text-[11px] font-bold text-indigo-700 uppercase">{proj.tech}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed font-medium">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  const ClassicTemplate = () => (
    <div className="text-black bg-white p-6 md:p-10 px-6 md:px-12 min-h-full" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
      <div className="text-center space-y-1 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold uppercase">{data.personal.name || 'FULL NAME'}</h1>
        <p className="text-[11px] md:text-[12px] font-medium border-y border-black py-1">
          {data.personal.location} | {data.personal.phone} | {data.personal.email}
        </p>
        <p className="text-[10px] md:text-[11px] italic">
          {data.personal.linkedin} | {data.personal.github}
        </p>
      </div>
      <div className="space-y-6">
        {data.objective && (
          <section>
            <h3 className="text-[13px] font-bold border-b border-black mb-2 uppercase">Professional Summary</h3>
            <p className="text-[12px] text-justify">{data.objective}</p>
          </section>
        )}
        {data.education.length > 0 && (
          <section>
            <h3 className="text-[13px] font-bold border-b border-black mb-3 uppercase">Education</h3>
            {data.education.map((edu, i) => (
              <div key={i} className="mb-2">
                <div className="flex justify-between font-bold text-[12px]"><span>{edu.institution}</span><span>{edu.period}</span></div>
                <div className="flex justify-between italic text-[12px]"><span>{edu.degree}</span><span>{edu.score && `GPA: ${edu.score}`}</span></div>
              </div>
            ))}
          </section>
        )}
        {data.experience.length > 0 && (
          <section>
            <h3 className="text-[13px] font-bold border-b border-black mb-3 uppercase">Work Experience</h3>
            {data.experience.map((exp, i) => (
              <div key={i} className="mb-4 page-break-inside-avoid">
                <div className="flex justify-between font-bold text-[12px]"><span>{exp.company}</span><span>{exp.period}</span></div>
                <div className="italic text-[12px] mb-1">{exp.role}</div>
                <p className="text-[11px] whitespace-pre-line leading-snug">{exp.description}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );

  const SidebarTemplate = () => (
    <div className="text-black bg-white flex flex-col md:flex-row min-h-full" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="w-full md:w-1/3 bg-slate-100 p-6 md:p-8 flex flex-col gap-6 md:gap-8 border-b md:border-b-0 md:border-r border-slate-200">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 leading-none">{data.personal.name || 'NAME'}</h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{data.personal.location}</p>
        </div>
        <div className="space-y-4">
          <h3 className="text-[11px] font-black uppercase text-indigo-700 tracking-[0.2em] border-b border-slate-300 pb-1">Contact</h3>
          <div className="space-y-3 text-[10px] font-bold text-slate-600">
             {data.personal.email && <p className="flex items-center gap-2"><Mail className="w-3 h-3"/> {data.personal.email}</p>}
             {data.personal.phone && <p className="flex items-center gap-2"><Phone className="w-3 h-3"/> {data.personal.phone}</p>}
             {data.personal.linkedin && <p className="flex items-center gap-2"><Linkedin className="w-3 h-3"/> {data.personal.linkedin}</p>}
             {data.personal.github && <p className="flex items-center gap-2"><Github className="w-3 h-3"/> {data.personal.github}</p>}
          </div>
        </div>
        {data.skills.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-[11px] font-black uppercase text-indigo-700 tracking-[0.2em] border-b border-slate-300 pb-1">Skills</h3>
            <div className="flex flex-wrap gap-1">
              {data.skills.map((s, i) => (
                <span key={i} className="text-[9px] bg-white border border-slate-200 px-2 py-1 rounded-md font-bold uppercase">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="w-full md:w-2/3 p-6 md:p-8">
        {data.objective && (
          <section className="mb-10">
            <h3 className="text-[12px] font-black uppercase text-slate-900 mb-3 tracking-widest">Summary</h3>
            <p className="text-[12px] text-slate-600 leading-relaxed font-medium">{data.objective}</p>
          </section>
        )}
        {data.experience.length > 0 && (
          <section className="mb-10">
            <h3 className="text-[12px] font-black uppercase text-slate-900 mb-5 tracking-widest">Experience</h3>
            <div className="space-y-6">
              {data.experience.map((exp, i) => (
                <div key={i} className="relative pl-4 border-l-2 border-slate-200 page-break-inside-avoid">
                  <div className="absolute top-0 -left-[5px] w-2 h-2 bg-indigo-500 rounded-full"></div>
                  <div className="mb-1"><p className="text-[13px] font-black text-slate-900">{exp.role}</p><p className="text-[11px] font-bold text-slate-500 uppercase">{exp.company} | {exp.period}</p></div>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full relative">
      <ResumeIntelligencePanel 
        isOpen={showIntelligence} 
        onClose={() => setShowIntelligence(false)} 
        currentResume={data}
        versions={versions}
        onLoadVersion={loadVersion}
      />

      {showTemplateModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-12 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="w-full max-w-7xl h-full flex flex-col bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,1)] overflow-hidden glass">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
              <div className="flex items-center gap-4">
                <div className="p-2 md:p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
                  <Palette className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base md:text-xl tracking-tight">Design Protocols</h3>
                  <p className="hidden md:block text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Live Content Synchronization</p>
                </div>
              </div>
              <button onClick={() => setShowTemplateModal(false)} className="p-2 hover:bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
                <X className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
            
            <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
              <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-white/5 p-4 md:p-8 overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                  {[
                    { id: 'modern', name: 'Modern Protocol', desc: 'High-contrast sans-serif layout. Optimized for ATS.' },
                    { id: 'classic', name: 'Classic Executive', desc: 'Formal serif typography. Ideal for corporate roles.' },
                    { id: 'sidebar', name: 'Sidebar Pro', desc: 'Dual-column architecture. Efficient scannability.' }
                  ].map((t) => (
                    <button 
                      key={t.id}
                      onClick={() => setPendingTemplate(t.id as ResumeTemplateId)}
                      className={`w-full p-4 md:p-6 rounded-3xl border text-left transition-all ${
                        (pendingTemplate || activeTemplate) === t.id 
                        ? 'bg-indigo-600/10 border-indigo-500 ring-2 ring-indigo-500/30' 
                        : 'bg-slate-950 border-white/5'
                      }`}
                    >
                      <h4 className="font-black text-white text-[10px] md:text-sm uppercase tracking-widest mb-1">{t.name}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-2 md:line-clamp-none">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-grow bg-slate-950 flex items-center justify-center p-4 md:p-12 overflow-hidden">
                <div className="relative w-full h-full max-w-[800px] overflow-hidden rounded-xl border border-white/5 shadow-2xl bg-white scale-[0.6] md:scale-[0.85] origin-center">
                  <div className="absolute inset-0 overflow-y-auto">
                    {(pendingTemplate || activeTemplate) === 'modern' && <ModernTemplate />}
                    {(pendingTemplate || activeTemplate) === 'classic' && <ClassicTemplate />}
                    {(pendingTemplate || activeTemplate) === 'sidebar' && <SidebarTemplate />}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 md:p-8 border-t border-white/5 flex items-center justify-between bg-slate-900/50">
               <div className="hidden md:flex items-center gap-4 text-slate-500">
                 <AlertTriangle className="w-5 h-5 text-amber-500" />
                 <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Switching will update the global UI protocol.</p>
               </div>
               <button 
                 onClick={applyTemplate}
                 disabled={!pendingTemplate || pendingTemplate === activeTemplate}
                 className="w-full md:w-auto px-12 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest transition-all bg-indigo-600 text-white disabled:bg-slate-800 disabled:text-slate-600"
               >
                 Deploy Protocol
               </button>
            </div>
          </div>
        </div>
      )}

      {notification && (
        <div className="fixed top-24 right-8 z-[100] animate-in slide-in-from-right-10 fade-in duration-300">
          <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl ${
            notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
          }`}>
            <Check className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-widest">{notification.message}</span>
          </div>
        </div>
      )}

      <div className="space-y-6 pb-20 no-print custom-scrollbar h-auto lg:h-[calc(100vh-160px)] lg:overflow-y-auto pr-0 lg:pr-4">
        <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900 p-3 rounded-3xl border border-white/5 shadow-2xl sticky top-0 z-30 glass gap-3 sm:gap-0">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className={`flex-grow sm:flex-grow-0 flex items-center border rounded-2xl px-3 py-1.5 transition-all ${isDirty ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-slate-950 border-white/5'}`}>
              <Camera className={`w-3.5 h-3.5 mr-2 ${isDirty ? 'text-indigo-400' : 'text-slate-700'}`} />
              <input 
                placeholder="Name Snapshot..." 
                className="bg-transparent text-[11px] font-black uppercase outline-none w-full sm:w-32 placeholder:text-slate-700 text-white tracking-widest"
                value={versionName}
                onChange={e => setVersionName(e.target.value)}
              />
            </div>
            <button 
              onClick={saveCurrentVersion}
              className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-2xl transition-all relative overflow-hidden ${
                isDirty || versionName 
                ? 'bg-indigo-600 text-white' 
                : 'bg-slate-800 text-slate-500 border border-white/5'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>Snapshot</span>
            </button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button onClick={() => setShowHistory(!showHistory)} className="p-2.5 rounded-2xl transition-all border bg-slate-800 border-white/5 text-slate-400"><History className="w-4 h-4" /></button>
            <button onClick={() => setShowIntelligence(true)} className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20"><MoreVertical className="w-4 h-4" /></button>
          </div>
        </div>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <h2 className="font-black text-sm uppercase tracking-widest text-white mb-6">Personal Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Full Name</label>
              <input 
                placeholder="John Doe"
                className={`w-full bg-slate-950 p-4 border rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30 ${!data.personal.name ? 'border-red-500/50' : 'border-white/5'}`} 
                value={data.personal.name} 
                onChange={e => setData({...data, personal: {...data.personal, name: e.target.value}})} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Email</label>
              <input 
                placeholder="john@example.com"
                className={`w-full bg-slate-950 p-4 border rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30 ${(!data.personal.email || !isValidEmail(data.personal.email)) ? 'border-red-500/50' : 'border-white/5'}`} 
                value={data.personal.email} 
                onChange={e => setData({...data, personal: {...data.personal, email: e.target.value}})} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Phone</label>
              <input 
                placeholder="+1 234 567 890"
                className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30" 
                value={data.personal.phone} 
                onChange={e => setData({...data, personal: {...data.personal, phone: e.target.value}})} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Location</label>
              <input 
                placeholder="San Francisco, CA"
                className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30" 
                value={data.personal.location} 
                onChange={e => setData({...data, personal: {...data.personal, location: e.target.value}})} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">LinkedIn Profile URL</label>
              <input 
                placeholder="linkedin.com/in/username"
                className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30" 
                value={data.personal.linkedin} 
                onChange={e => setData({...data, personal: {...data.personal, linkedin: e.target.value}})} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">GitHub Profile</label>
              <input 
                placeholder="github.com/username"
                className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30" 
                value={data.personal.github} 
                onChange={e => setData({...data, personal: {...data.personal, github: e.target.value}})} 
              />
            </div>
          </div>
        </section>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm uppercase tracking-widest text-white">Career Vision</h2>
            <button onClick={() => handleAIImprove('objective', data.objective, 'objective')} className="text-[10px] flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest transition-all hover:bg-indigo-500">
              {isPolishing === 'objective' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              AI Polish
            </button>
          </div>
          <textarea className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl h-32 resize-none text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/30" value={data.objective} onChange={e => setData({...data, objective: e.target.value})} />
        </section>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm uppercase tracking-widest text-white">Technical Skills</h2>
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
              <Code className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-4">
            <input 
              placeholder="Add skill (e.g. React, TypeScript, Python) - Press Enter" 
              className="w-full bg-slate-950 p-4 border border-white/5 rounded-2xl outline-none text-white focus:ring-2 focus:ring-indigo-500/30"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = e.currentTarget.value.trim();
                  if (val && !data.skills.includes(val)) {
                    setData({...data, skills: [...data.skills, val]});
                    e.currentTarget.value = '';
                  }
                }
              }}
            />
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 group">
                  {skill}
                  <button onClick={() => setData({...data, skills: data.skills.filter((_, idx) => idx !== i)})} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm uppercase tracking-widest text-white">Education</h2>
            <button onClick={addEducation} className="p-2 hover:bg-white/5 rounded-xl text-indigo-400"><Plus className="w-5 h-5" /></button>
          </div>
          <div className="space-y-6">
            {data.education.map((edu, idx) => (
              <div key={idx} className="p-4 md:p-6 bg-slate-950 border border-white/5 rounded-3xl space-y-4 relative">
                <button onClick={() => setData({...data, education: data.education.filter((_, i) => i !== idx)})} className="absolute top-6 right-6 text-slate-700 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Institution" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={edu.institution} onChange={e => { const n = [...data.education]; n[idx].institution = e.target.value; setData({...data, education: n}); }} />
                  <input placeholder="Degree" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={edu.degree} onChange={e => { const n = [...data.education]; n[idx].degree = e.target.value; setData({...data, education: n}); }} />
                  <input placeholder="Period (e.g. 2020 - 2024)" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={edu.period} onChange={e => { const n = [...data.education]; n[idx].period = e.target.value; setData({...data, education: n}); }} />
                  <input placeholder="GPA / Score" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={edu.score} onChange={e => { const n = [...data.education]; n[idx].score = e.target.value; setData({...data, education: n}); }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm uppercase tracking-widest text-white">Professional History</h2>
            <button onClick={addExperience} className="p-2 hover:bg-white/5 rounded-xl text-indigo-400"><Plus className="w-5 h-5" /></button>
          </div>
          <div className="space-y-6">
            {data.experience.map((exp, idx) => (
              <div key={idx} className="p-4 md:p-6 bg-slate-950 border border-white/5 rounded-3xl space-y-4 relative">
                <div className="flex justify-between items-center pr-10">
                  <h4 className="text-[10px] font-black uppercase text-indigo-500 tracking-widest">Entry #{idx + 1}</h4>
                  <button onClick={() => handleAIImprove(`exp-${idx}`, exp.description, 'description')} className="text-[9px] flex items-center gap-2 px-3 py-1.5 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
                    {isPolishing === `exp-${idx}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    AI Polish
                  </button>
                </div>
                <button onClick={() => setData({...data, experience: data.experience.filter((_, i) => i !== idx)})} className="absolute top-6 right-6 text-slate-700 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Role" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={exp.role} onChange={e => { const n = [...data.experience]; n[idx].role = e.target.value; setData({...data, experience: n}); }} />
                  <input placeholder="Company" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={exp.company} onChange={e => { const n = [...data.experience]; n[idx].company = e.target.value; setData({...data, experience: n}); }} />
                </div>
                <textarea className="w-full bg-slate-900 p-4 text-xs border border-white/5 rounded-xl h-32 resize-none text-slate-300 outline-none focus:ring-1 focus:ring-indigo-500/30" placeholder="Description of your accomplishments..." value={exp.description} onChange={e => { const n = [...data.experience]; n[idx].description = e.target.value; setData({...data, experience: n}); }} />
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-white/5 glass">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-black text-sm uppercase tracking-widest text-white">Project Laboratory</h2>
            <button onClick={addProject} className="p-2 hover:bg-white/5 rounded-xl text-indigo-400"><Plus className="w-5 h-5" /></button>
          </div>
          <div className="space-y-6">
            {data.projects.map((proj, idx) => (
              <div key={idx} className="p-4 md:p-6 bg-slate-950 border border-white/5 rounded-3xl space-y-4 relative">
                <div className="flex justify-between items-center pr-10">
                  <h4 className="text-[10px] font-black uppercase text-indigo-500 tracking-widest">Entry #{idx + 1}</h4>
                  <button onClick={() => handleAIImprove(`proj-${idx}`, proj.description, 'description')} className="text-[9px] flex items-center gap-2 px-3 py-1.5 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
                    {isPolishing === `proj-${idx}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    AI Polish
                  </button>
                </div>
                <button onClick={() => setData({...data, projects: data.projects.filter((_, i) => i !== idx)})} className="absolute top-6 right-6 text-slate-700 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input placeholder="Project Title" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={proj.title} onChange={e => { const n = [...data.projects]; n[idx].title = e.target.value; setData({...data, projects: n}); }} />
                  <input placeholder="Technologies (e.g. React, Node.js)" className="w-full bg-slate-900 p-3 text-xs border border-white/5 rounded-xl text-white outline-none focus:ring-1 focus:ring-indigo-500/30" value={proj.tech} onChange={e => { const n = [...data.projects]; n[idx].tech = e.target.value; setData({...data, projects: n}); }} />
                </div>
                <textarea className="w-full bg-slate-900 p-4 text-xs border border-white/5 rounded-xl h-32 resize-none text-slate-300 outline-none focus:ring-1 focus:ring-indigo-500/30" placeholder="Technical breakdown of your project..." value={proj.description} onChange={e => { const n = [...data.projects]; n[idx].description = e.target.value; setData({...data, projects: n}); }} />
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="lg:sticky lg:top-24 h-auto lg:h-[calc(100vh-140px)] space-y-4 mb-20 md:mb-0">
        <div className="flex flex-col sm:flex-row justify-between items-center no-print px-2 gap-4">
           <button onClick={() => setShowTemplateModal(true)} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
             <Palette className="w-4 h-4 text-indigo-400" />
             Design Protocol
           </button>
           <button 
             onClick={handleGeneratePDF} 
             disabled={isGeneratingPDF}
             className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-white text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl disabled:bg-slate-300 transition-all"
           >
             {isGeneratingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
             Export PDF
           </button>
        </div>
        <div id="resume-preview" className="bg-white w-full h-full min-h-[500px] shadow-2xl rounded p-0 overflow-y-auto text-black custom-scrollbar border border-white/10">
           <div id="resume-preview-content">
             {activeTemplate === 'modern' && <ModernTemplate />}
             {activeTemplate === 'classic' && <ClassicTemplate />}
             {activeTemplate === 'sidebar' && <SidebarTemplate />}
           </div>
        </div>
      </div>
    </div>
  );
};
