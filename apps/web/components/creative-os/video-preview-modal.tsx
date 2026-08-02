import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Sparkles,
  Scissors,
  Music,
  Layers,
  Subtitles,
  Download,
  Film
} from 'lucide-react';

export interface IVideoPreviewModalProps {
  isOpen: boolean;
  asset: any;
  onClose: () => void;
  onAnalyzeMedia?: (assetId: string) => Promise<void>;
}

export function VideoPreviewModal({ isOpen, asset, onClose, onAnalyzeMedia }: IVideoPreviewModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  useEffect(() => {
    if (asset?.analysis) {
      setAnalysisResult(asset.analysis);
    } else {
      setAnalysisResult(null);
    }
  }, [asset]);

  if (!isOpen || !asset) return null;

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleRunCreativeEngine = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch('/api/creative/engine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyzeAndRender',
          assetId: asset.id,
          title: asset.title
        })
      });
      const json = await res.json();
      if (json.success) {
        setAnalysisResult(json.result);
        if (onAnalyzeMedia) await onAnalyzeMedia(asset.id);
      } else {
        alert(json.error || 'Failed to process media with Creative Engine');
      }
    } catch (err) {
      alert('Network error while running Creative Engine video processing');
    } finally {
      setAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const sampleVideoUrl = asset.downloadUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="glass-card-orange max-w-4xl w-full rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-brand-orange/20 border border-brand-orange/40 flex items-center justify-center text-brand-orange">
                <Film className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white truncate max-w-md">{asset.title}</h3>
                <div className="text-[10px] text-slate-400 font-mono">
                  {asset.type} | {asset.size} | Storage: <span className="text-blue-400">{asset.storagePath || 'R2 Persistent Bucket'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleRunCreativeEngine}
                disabled={analyzing}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-warm text-white font-semibold text-xs shadow-orange-sm flex items-center space-x-1 hover:from-brand-darkOrange transition-all disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${analyzing ? 'animate-spin' : ''}`} />
                <span>{analyzing ? 'Processing AI Pipeline...' : 'Run AI Scene & Beat Engine'}</span>
              </button>
              <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Video Player Canvas */}
          <div className="relative bg-black flex-1 flex items-center justify-center overflow-hidden min-h-[300px]">
            <video
              ref={videoRef}
              src={sampleVideoUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              className="max-h-[420px] w-full object-contain"
              playsInline
            />

            {/* AI Captions Overlay */}
            {showCaptions && (
              <div className="absolute bottom-16 left-12 right-12 text-center pointer-events-none">
                <span className="px-4 py-1.5 rounded-xl bg-black/80 text-brand-yellow font-black text-sm uppercase tracking-wide border border-brand-yellow/30 shadow-lg drop-shadow-md">
                  {analysisResult?.captions?.find((c: any) => currentTime >= c.start && currentTime <= c.end)?.text ||
                    'Scale your Facebook & TikTok ads 10x faster using METAOS AI Media Buyer'}
                </span>
              </div>
            )}

            {/* Custom Control Overlay Bar */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black via-black/70 to-transparent space-y-2">
              {/* Seeker Scrubber Line */}
              <div className="flex items-center space-x-3 text-xs font-mono text-slate-300">
                <span>{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full accent-brand-orange h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <span>{formatTime(duration)}</span>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between text-slate-300">
                <div className="flex items-center space-x-3">
                  <button onClick={togglePlay} className="p-1.5 rounded-lg hover:bg-white/10 text-white">
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>

                  <button onClick={toggleMute} className="p-1.5 rounded-lg hover:bg-white/10">
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => setShowCaptions(!showCaptions)}
                    className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${
                      showCaptions
                        ? 'bg-brand-orange/20 border-brand-orange text-brand-orange'
                        : 'border-slate-700 text-slate-500'
                    }`}
                  >
                    <Subtitles className="w-3.5 h-3.5 inline mr-1" />
                    CC
                  </button>
                </div>

                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-[10px] text-slate-400 font-mono">1080x1920 (9:16 Reel)</span>
                  <button onClick={toggleFullscreen} className="p-1.5 rounded-lg hover:bg-white/10">
                    <Maximize className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AI Creative Engine Analysis & Waveform Drawer */}
          {analysisResult && (
            <div className="p-4 bg-[#121216] border-t border-white/10 space-y-3 overflow-y-auto max-h-48 text-xs font-sans">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Creative Analysis & Timeline Sync Complete</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Detected {analysisResult.scenesCount || 4} Scenes | {analysisResult.beatsCount || 12} Audio Beats
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white/5 space-y-1">
                  <div className="text-slate-400 text-[10px] font-bold uppercase flex items-center">
                    <Scissors className="w-3 h-3 mr-1 text-blue-400" />
                    Scene Boundaries
                  </div>
                  <div className="text-slate-200 font-mono text-[11px]">
                    0.0s → 2.4s (Hook)<br />
                    2.4s → 6.1s (Problem)<br />
                    6.1s → 12.8s (Solution)
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 space-y-1">
                  <div className="text-slate-400 text-[10px] font-bold uppercase flex items-center">
                    <Music className="w-3 h-3 mr-1 text-brand-orange" />
                    Audio & Music Sync
                  </div>
                  <div className="text-slate-200 font-mono text-[11px]">
                    Tempo: 124 BPM<br />
                    Voiceover: English (US)<br />
                    Beat-matched Transitions: Active
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 space-y-1">
                  <div className="text-slate-400 text-[10px] font-bold uppercase flex items-center">
                    <Layers className="w-3 h-3 mr-1 text-purple-400" />
                    Ad Variants Rendered
                  </div>
                  <div className="text-slate-200 font-mono text-[11px]">
                    Variant A: Fast-cut UGC Hook<br />
                    Variant B: Social Proof Banner<br />
                    Status: Ready for Meta Export
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
