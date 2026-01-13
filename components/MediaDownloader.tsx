
import React, { useState } from 'react';
import { UrlInput } from './UrlInput';
import { MediaCard } from './MediaCard';
import { MediaMetadata } from '../types';
import { DownloadCloud, Info } from 'lucide-react';

export const MediaDownloader: React.FC = () => {
  const [metadata, setMetadata] = useState<MediaMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMedia = async (url: string) => {
    setIsLoading(true);
    setError(null);
    setMetadata(null);

    // Simulated API call for fetching media info
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Validation for simple URL formats
      if (!url.includes('http')) {
        throw new Error('Please provide a valid URL starting with http:// or https://');
      }

      // Mocking high-quality metadata as per original objective
      const mockMetadata: MediaMetadata = {
        title: "Advanced System Architecture & Engineering Principles - Lecture 12",
        author: "Tech Academy Pro",
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
        duration: "12:45",
        platform: "EducationX",
        formats: [
          { type: 'video', quality: '1080p Full HD', extension: 'mp4', size: '124 MB' },
          { type: 'video', quality: '720p HD', extension: 'mp4', size: '64 MB' },
          { type: 'video', quality: '480p SD', extension: 'mp4', size: '28 MB' },
          { type: 'audio', quality: '320kbps High', extension: 'mp3', size: '12 MB' },
          { type: 'audio', quality: '128kbps Standard', extension: 'mp3', size: '5 MB' },
        ]
      };
      
      setMetadata(mockMetadata);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch media information. Ensure the link is publicly accessible.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-3 px-6 py-2 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-indigo-500/20 glass">
          <DownloadCloud className="w-4 h-4 animate-bounce" />
          Cloud Capture Active
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight">Media Archiver</h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed font-medium">
          Fetch and save publicly accessible video links for educational and personal use. 
        </p>
      </div>

      <div className="bg-slate-900/50 p-6 md:p-10 rounded-[2.5rem] border border-white/5 glass shadow-2xl">
        <UrlInput onFetch={fetchMedia} isLoading={isLoading} error={error} />
        
        <div className="mt-8 p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 flex gap-3">
          <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
            This tool is for personal and educational use only. Users are responsible for content rights and adhering to the source platform's terms of service.
          </p>
        </div>
      </div>

      {metadata && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <MediaCard data={metadata} />
        </div>
      )}
    </div>
  );
};
