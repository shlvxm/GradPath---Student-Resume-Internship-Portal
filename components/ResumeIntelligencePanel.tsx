
import React, { useState, useEffect } from 'react';
import { 
  X, 
  Target, 
  BarChart, 
  History as HistoryIcon, 
  FileCheck, 
  AlertCircle, 
  CheckCircle2, 
  Zap, 
  Loader2, 
  Briefcase,
  ChevronRight,
  ClipboardList,
  RotateCcw,
  Trash2,
  Save
} from 'lucide-react';
import { ResumeData, InternshipApplication, ResumeVersion } from '../types';
import { analyzeResumeATS, matchJobDescription } from '../services/geminiService';

interface ResumeIntelligencePanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  versions: ResumeVersion[];
  onLoadVersion: (v: ResumeVersion) => void;
}

export const ResumeIntelligencePanel: React.FC<ResumeIntelligencePanelProps> = ({ 
  isOpen, 
  onClose, 
  currentResume,
  versions,
  onLoadVersion
}) => {
  const [activeTab, setActiveTab] = useState<'ats' | 'match' | 'versions' | 'tracking'>('ats');
  const [atsResult, setAtsResult] = useState<any>(null);
  const [isAnalyzingATS, setIsAnalyzingATS] = useState(false);
  
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState<any>(null);
  const [isMatching, setIsMatching] = useState(false);

  const [applications, setApplications] = useState<InternshipApplication[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('intern-apps');
    if (saved) setApplications(JSON.parse(saved));
  }, [isOpen]);

  const handleATSCheck = async () => {
    setIsAnalyzingATS(true);
    try {
      const result = await analyzeResumeATS(currentResume);
      setAtsResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingATS(false);
    }
  };

  const handleJobMatch = async () => {
    if (!jobDescription.trim()) return;
    setIsMatching(true);
    try {
      const result = await matchJobDescription(currentResume, jobDescription);
      setMatchResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] animate-in fade-in duration-300" 
          onClick={onClose} 
        />
      )}

      {/* Side Panel */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-950 border-l border-white/5 z-[70] shadow-2xl transition-transform duration-500 ease-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'} glass flex flex-col no-print`}>
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-widest leading-none">Intelligence Hub</h3>
              <p className="text-[10px] text-slate-500 uppercase font-black mt-1 tracking-tighter">Advanced Protocol Utility</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-all">
            <X className="w-5 h-5 text-slate-500 hover:text-white" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/5 bg-slate-900/50">
          {[
            { id: 'ats', icon: FileCheck, label: 'ATS' },
            { id: 'match', icon: Target, label: 'Match' },
            { id: 'versions', icon: HistoryIcon, label: 'Archive' },
            { id: 'tracking', icon: ClipboardList, label: 'Apps' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 flex flex-col items-center gap-2 text-[8px] font-black uppercase tracking-widest transition-all relative ${
                activeTab === tab.id ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 animate-in fade-in slide-in-from-bottom-1" />
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-grow overflow-y-auto custom-scrollbar p-6 space-y-6">
          
          {/* Versions Tab */}
          {activeTab === 'versions' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3">
                <HistoryIcon className="w-5 h-5 text-indigo-400" />
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Document Archival History</h4>
              </div>
              
              {versions.length > 0 ? (
                <div className="space-y-3">
                  {versions.map((v) => (
                    <div key={v.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between group hover:bg-white/10 transition-all">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-black text-white uppercase tracking-tight">{v.name}</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black">{new Date(v.timestamp).toLocaleDateString()} at {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => onLoadVersion(v)}
                          className="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-xl transition-all"
                          title="Restore this version"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4 opacity-30">
                  <HistoryIcon className="w-12 h-12 text-white mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No archival snapshots recorded</p>
                </div>
              )}
            </div>
          )}

          {/* ATS Analysis Tab */}
          {activeTab === 'ats' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              {!atsResult ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto opacity-20 border border-white/10">
                    <FileCheck className="w-8 h-8 text-white" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">No active analysis</p>
                    <p className="text-slate-600 text-[10px] uppercase font-black leading-relaxed">Let AI evaluate your current content<br/>for professional compatibility.</p>
                  </div>
                  <button 
                    onClick={handleATSCheck}
                    disabled={isAnalyzingATS}
                    className="w-full bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest py-4 rounded-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-600/20 disabled:bg-slate-800"
                  >
                    {isAnalyzingATS ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart className="w-4 h-4" />}
                    Begin Neural Audit
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 flex flex-col items-center text-center space-y-4">
                    <div className="relative">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-800" />
                        <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" 
                          strokeDasharray={251.2} 
                          strokeDashoffset={251.2 - (251.2 * atsResult.score) / 100}
                          className="text-indigo-500 transition-all duration-1000 ease-out" 
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-black text-white">{atsResult.score}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-black text-white text-xs uppercase tracking-widest">ATS Compatibility Score</h4>
                      <p className="text-[10px] text-slate-500 uppercase font-black mt-1">Global Standard Rating</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      Critical Feedback
                    </h5>
                    <div className="space-y-2">
                      {atsResult.feedback.map((f: string, i: number) => (
                        <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-slate-300 font-medium leading-relaxed">
                          • {f}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-indigo-400" />
                      Missing Keywords
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {atsResult.missingKeywords.map((k: string, i: number) => (
                        <span key={i} className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleATSCheck} 
                    className="w-full bg-slate-900 border border-white/10 text-slate-400 font-black uppercase text-[10px] tracking-widest py-3 rounded-2xl hover:text-white transition-all"
                  >
                    Refresh Analysis
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Job Matcher Tab */}
          {activeTab === 'match' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Target Job Description</label>
                  <textarea 
                    placeholder="Paste the requirements from the job posting..."
                    className="w-full bg-slate-950 border border-white/5 rounded-[1.5rem] p-5 text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500/30 h-40 resize-none font-medium leading-relaxed placeholder:text-slate-800"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>
                <button 
                  onClick={handleJobMatch}
                  disabled={isMatching || !jobDescription.trim()}
                  className="w-full bg-indigo-600 text-white font-black uppercase text-[10px] tracking-widest py-4 rounded-2xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-600/20 disabled:bg-slate-800"
                >
                  {isMatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                  Match Content
                </button>
              </div>

              {matchResult && (
                <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 p-5 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Match Success</p>
                      <p className="text-3xl font-black text-white">{matchResult.matchPercentage}%</p>
                    </div>
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                      <CheckCircle2 className={`w-6 h-6 ${matchResult.matchPercentage > 70 ? 'text-emerald-500' : 'text-amber-500'}`} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tailoring Suggestions</h5>
                    <div className="space-y-2">
                      {matchResult.tailorSuggestions.map((s: string, i: number) => (
                        <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-slate-300 font-medium leading-relaxed">
                          • {s}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tracking Tab */}
          {activeTab === 'tracking' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="space-y-4">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-indigo-400" />
                  Application Usage History
                </h5>
                
                {applications.length > 0 ? (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center border border-white/5 text-slate-500 group-hover:text-indigo-400 transition-colors">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-white uppercase tracking-tight">{app.company}</p>
                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-tighter mt-0.5">{app.role}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full border ${
                            app.status === 'Selected' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                            app.status === 'Rejected' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                            'bg-slate-800 border-white/5 text-slate-400'
                          }`}>
                            {app.status}
                          </span>
                          <span className="text-[8px] text-slate-600 font-mono">{app.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center space-y-4 opacity-30">
                    <ClipboardList className="w-12 h-12 text-white mx-auto" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No matching applications tracked</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Disclaimer */}
        <div className="p-6 bg-slate-900/50 border-t border-white/5">
           <div className="flex gap-3">
             <AlertCircle className="w-4 h-4 text-slate-600 flex-shrink-0" />
             <p className="text-[9px] text-slate-600 font-black uppercase leading-relaxed tracking-widest">
               AI Audits are benchmarks only. Always seek manual expert peer review for critical applications.
             </p>
           </div>
        </div>
      </div>
    </>
  );
};
