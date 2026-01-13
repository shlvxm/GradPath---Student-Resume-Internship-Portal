
import React from 'react';
import { 
  Briefcase, 
  FileText, 
  ClipboardList, 
  GraduationCap, 
  Sparkles, 
  Instagram, 
  Mail, 
  ShieldCheck, 
  ExternalLink,
  Code
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'aitools', label: 'AI Tools', icon: Sparkles },
    { id: 'tracker', label: 'Tracker', icon: ClipboardList },
    { id: 'internships', label: 'Browse', icon: Briefcase },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-purple-600/10 blur-[100px] rounded-full"></div>
      </div>

      <nav className="border-b border-white/5 glass sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setActiveTab('resume')}>
              <div className="bg-indigo-600 p-2 rounded-xl group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-600/20">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tighter text-white">
                GradPath<span className="text-indigo-500">.</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-4 lg:gap-6">
              {navItems.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 text-[10px] lg:text-xs font-bold uppercase tracking-widest transition-all px-3 py-2 rounded-xl ${
                    activeTab === tab.id 
                    ? 'text-white bg-white/5 border border-white/10' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <tab.icon className={`w-3.5 h-3.5 ${activeTab === tab.id ? 'text-indigo-400' : ''}`} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-xl border-t border-white/5 z-[60] px-4 py-3 flex justify-around items-center no-print">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === item.id ? 'text-indigo-400 scale-110' : 'text-slate-500'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[8px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </div>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-8 relative z-10 mb-20 md:mb-0">
        {children}
      </main>

      <footer className="bg-slate-950 border-t border-white/5 pt-20 pb-12 no-print relative z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
            {/* Resources */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-white">
                <ExternalLink className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-black uppercase tracking-[0.2em]">Resources</h4>
              </div>
              <ul className="space-y-3">
                {navItems.map((link) => (
                  <li key={link.id}>
                    <button 
                      onClick={() => setActiveTab(link.id)}
                      className="text-slate-500 hover:text-indigo-400 text-sm transition-colors font-medium"
                    >
                      {link.label} Portal
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal & Terms */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-white">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-black uppercase tracking-[0.2em]">Legal Protocol</h4>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <h5 className="text-[10px] font-black text-white uppercase tracking-widest mb-2">Terms & Conditions</h5>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                    This tool is for personal and educational use only. Users are solely responsible for professional data accuracy and application integrity.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-6 md:gap-8">
              <a 
                href="https://instagram.com/tryshivam" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 transition-colors group"
              >
                <Instagram className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-widest">@tryshivam</span>
              </a>
              <a 
                href="mailto:wasshivam@gmail.com" 
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 transition-colors group"
              >
                <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold uppercase tracking-widest">wasshivam@gmail.com</span>
              </a>
              
              {/* Developed by credit */}
              <div className="flex items-center gap-2 text-slate-600 border-l border-white/10 pl-6 hidden md:flex">
                <Code className="w-3.5 h-3.5" />
                <span className="text-[11px] font-black uppercase tracking-[0.2em]">Developed by <span className="text-indigo-500/80">cvam</span></span>
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end gap-1">
              {/* Mobile version of credit */}
              <div className="md:hidden flex items-center gap-2 text-slate-600 mb-2">
                <Code className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Developed by <span className="text-indigo-500/80">cvam</span></span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
