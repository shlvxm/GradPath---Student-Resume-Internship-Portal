
import React, { useState, useRef, useEffect } from 'react';
// Correctly importing the required types now that they are exported in types.ts
import { MediaMetadata, MediaFormat } from '../types';
import { 
  Play, 
  Pause,
  Clock, 
  User, 
  HardDrive, 
  Download, 
  Music, 
  Video, 
  Volume2, 
  Layers,
  CheckCircle2,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface MediaCardProps {
  data: MediaMetadata;
}

export const MediaCard: React.FC<MediaCardProps> = ({ data }) => {
  const videoFormats = data.formats.filter(f => f.type === 'video');
  const audioFormats = data.formats.filter(f => f.type === 'audio');

  const extractionOptions: MediaFormat[] = audioFormats.length > 0 ? audioFormats : [
    { type: 'audio', quality: '128kbps', extension: 'mp3', size: '3.2 MB' },
    { type: 'audio', quality: '320kbps', extension: 'mp3', size: '8.5 MB' },
    { type: 'audio', quality: 'High Fidelity', extension: 'aac', size: '12.1 MB' },
  ];

  const [selectedAudioIdx, setSelectedAudioIdx] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [isAudioExpanded, setIsAudioExpanded] = useState(true);
  const [isVideoExpanded, setIsVideoExpanded] = useState(videoFormats.length > 0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

  const activeAudio = extractionOptions[selectedAudioIdx];

  useEffect(() => {
    if (isAutoPlay && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.log("Auto-play blocked by browser"));
      setIsPlaying(true);
    }
  }, [selectedAudioIdx, isAutoPlay]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = (format: MediaFormat) => {
    alert(`Starting simulated download for: ${data.title}\nQuality: ${format.quality}\nFormat: ${format.extension.toUpperCase()}`);
  };

  const handleDownloadAllAudio = () => {
    const confirmBatch = confirm(`Download All Audio Formats?\n\nThis will initiate ${extractionOptions.length} separate downloads.`);
    if (confirmBatch) {
      extractionOptions.forEach((format, index) => {
        setTimeout(() => handleDownload(format), index * 400);
      });
    }
  };

  const handleDownloadAllVideo = () => {
    const confirmBatch = confirm(`Download All Video Formats?\n\nThis will initiate ${videoFormats.length} separate downloads.`);
    if (confirmBatch) {
      videoFormats.forEach((format, index) => {
        setTimeout(() => handleDownload(format), index * 400);
      });
    }
  };

  // Fixed FormatItem to use MediaFormat type instead of any
  const FormatItem = ({ format }: { format: MediaFormat }) => (
    <button
      onClick={() => handleDownload(format)}
      className="flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-700/80 border border-slate-700/50 rounded-xl transition-all group w-full text-left"
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${format.type === 'video' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-pink-500/10 text-pink-400'}`}>
          {format.type === 'video' ? <Video className="w-4 h-4" /> : <Music className="w-4 h-4" />}
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            {format.quality}
            <span className="text-[10px] bg-slate-700 px-1 rounded text-slate-400 font-bold">{format.extension.toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <HardDrive className="w-3 h-3" />
            {format.size}
          </div>
        </div>
      </div>
      <div className="p-2 rounded-lg bg-indigo-600 group-hover:bg-indigo-500 text-white opacity-0 group-hover:opacity-100 transition-opacity">
        <Download className="w-4 h-4" />
      </div>
    </button>
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
      <audio 
        ref={audioRef} 
        src={previewAudioUrl} 
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
      
      <div className="grid md:grid-cols-2">
        {/* Preview Section */}
        <div className="relative aspect-video md:aspect-auto overflow-hidden bg-slate-800">
          <img 
            src={data.thumbnail} 
            alt={data.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60"></div>
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
             <span className="px-2 py-1 bg-black/70 backdrop-blur-md rounded text-xs font-mono text-white flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {data.duration}
             </span>
             <div className="p-3 bg-indigo-600 rounded-full shadow-xl">
               <Play className="w-6 h-6 text-white fill-current" />
             </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="p-6 md:p-8 flex flex-col h-full overflow-y-auto max-h-[850px] custom-scrollbar">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-block px-2 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider rounded border border-indigo-500/20">
                {data.platform} Verified
              </span>
              <div className="flex items-center gap-1 text-green-500 text-[10px] font-bold uppercase tracking-tighter">
                <CheckCircle2 className="w-3 h-3" />
                Live Grounding Check
              </div>
            </div>
            <h2 className="text-xl font-bold text-white mb-2 line-clamp-2 leading-tight">
              {data.title}
            </h2>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <User className="w-4 h-4" />
              <span>{data.author}</span>
            </div>
          </div>

          {/* Grounding Sources */}
          {data.sources && data.sources.length > 0 && (
            <div className="mb-6 p-4 bg-slate-800/30 rounded-2xl border border-slate-700/30">
              <div className="flex items-center gap-2 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <Search className="w-3 h-3" />
                Verified Information Sources
              </div>
              <div className="space-y-2">
                {data.sources.map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between group p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                  >
                    <span className="text-xs text-slate-400 line-clamp-1 group-hover:text-indigo-400">{source.title}</span>
                    <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-indigo-400" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* AUDIO SECTION */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
              <button 
                onClick={() => setIsAudioExpanded(!isAudioExpanded)}
                className="w-full flex items-center justify-between p-4 bg-slate-800/20 hover:bg-slate-800/40 transition-colors border-b border-slate-800/50"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-pink-500/10 text-pink-500 rounded-lg">
                    <Music className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm text-slate-100">Audio Formats</span>
                  <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-slate-400 font-bold">{extractionOptions.length}</span>
                </div>
                {isAudioExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {isAudioExpanded && (
                <div className="p-4 space-y-5 animate-in slide-in-from-top-2 duration-300">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-pink-500/10 text-pink-500 rounded">
                          <Volume2 className="w-3 h-3" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preview Player</span>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter group-hover:text-pink-400 transition-colors">Auto-play</span>
                        <div className="relative">
                          <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={isAutoPlay}
                            onChange={(e) => setIsAutoPlay(e.target.checked)}
                          />
                          <div className={`block w-8 h-4 rounded-full transition-colors ${isAutoPlay ? 'bg-pink-500' : 'bg-slate-700'}`}></div>
                          <div className={`absolute left-1 top-1 bg-white w-2 h-2 rounded-full transition-transform ${isAutoPlay ? 'translate-x-4' : ''}`}></div>
                        </div>
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {extractionOptions.map((opt, idx) => (
                        <button
                          key={`qual-chip-${idx}`}
                          onClick={() => setSelectedAudioIdx(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            selectedAudioIdx === idx 
                            ? 'bg-pink-500 border-pink-500 text-white shadow-md shadow-pink-500/20' 
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          {opt.quality}
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-800/30 rounded-xl p-3 border border-slate-700/30">
                      <div className="flex items-center justify-between gap-4">
                        <button 
                          onClick={togglePlay}
                          className="w-9 h-9 flex items-center justify-center bg-pink-500 hover:bg-pink-400 text-white rounded-full transition-all"
                        >
                          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current translate-x-0.5" />}
                        </button>
                        <div className="flex-grow space-y-1">
                          <input 
                            type="range"
                            min="0"
                            max={duration || 100}
                            value={currentTime}
                            onChange={handleSeek}
                            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                          />
                          <div className="flex justify-between text-[9px] font-mono text-slate-500">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => handleDownload(activeAudio)}
                        className="bg-pink-600 hover:bg-pink-500 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-pink-500/10 group"
                      >
                        <Download className="w-4 h-4 text-white group-hover:translate-y-0.5 transition-transform" />
                        <span className="text-white font-bold text-xs uppercase">{activeAudio.quality}</span>
                      </button>
                      <button 
                        onClick={handleDownloadAllAudio}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all group"
                      >
                        <Layers className="w-4 h-4 text-pink-400 group-hover:rotate-12 transition-transform" />
                        <span className="text-slate-100 font-bold text-xs uppercase">Batch</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* VIDEO SECTION */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
              <button 
                onClick={() => setIsVideoExpanded(!isVideoExpanded)}
                className="w-full flex items-center justify-between p-4 bg-slate-800/20 hover:bg-slate-800/40 transition-colors border-b border-slate-800/50"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <Video className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm text-slate-100">Video Formats</span>
                  <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-slate-400 font-bold">{videoFormats.length}</span>
                </div>
                {isVideoExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {isVideoExpanded && (
                <div className="p-4 space-y-3 animate-in slide-in-from-top-2 duration-300">
                  {videoFormats.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 gap-2">
                        {videoFormats.map((format, idx) => (
                          <FormatItem key={`vid-list-${idx}`} format={format} />
                        ))}
                      </div>
                      <button 
                        onClick={handleDownloadAllVideo}
                        className="w-full mt-2 py-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-xl text-[10px] font-bold text-indigo-400 uppercase tracking-widest transition-all"
                      >
                        Grab All Video Qualities
                      </button>
                    </>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-slate-500 text-xs italic">No direct video formats identified for this media.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
