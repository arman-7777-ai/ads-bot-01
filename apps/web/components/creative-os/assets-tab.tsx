import React, { useState } from 'react';
import { Image, Video, FileText, Upload, Tag, Search, Palette, Sparkles, Trash2, Play, Film } from 'lucide-react';
import { VideoPreviewModal } from './video-preview-modal.js';

export interface IAssetsTabProps {
  assets: any[];
  brandKit: any;
  onRefreshAssets?: () => Promise<void>;
}

export function AssetsTab({ assets, brandKit, onRefreshAssets }: IAssetsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedVideoAsset, setSelectedVideoAsset] = useState<any | null>(null);

  const filteredAssets = assets.filter(
    (a) =>
      a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.tags?.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleFileUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setUploadProgress(10);
    try {
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        setUploadProgress(35);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('projectId', 'proj_default');

        setUploadProgress(70);
        const res = await fetch('/api/creative/assets', {
          method: 'POST',
          body: formData
        });
        const json = await res.json();
        setUploadProgress(95);

        if (!json.success) {
          alert(json.error || `Failed to upload file ${file.name}`);
        }
      }
      setUploadProgress(100);
      if (onRefreshAssets) await onRefreshAssets();
    } catch (err) {
      alert('Network error while uploading asset to persistent storage');
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/creative/assets?id=${id}`, {
        method: 'DELETE'
      });
      const json = await res.json();
      if (json.success) {
        if (onRefreshAssets) await onRefreshAssets();
      } else {
        alert(json.error || 'Failed to delete asset from persistent storage');
      }
    } catch (err) {
      alert('Network error while deleting asset');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Kit Card */}
      <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-3">
        <div className="flex items-center space-x-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
          <Palette className="w-4 h-4" />
          <span>Brand Kit & Style Guidelines</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-white/5 space-y-1">
            <div className="text-slate-400 text-[10px] uppercase">Brand Colors</div>
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 rounded-full bg-[#FF6B00] border border-white/20" />
              <span className="text-white font-mono">{brandKit?.primaryColor || '#FF6B00'}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/5 space-y-1">
            <div className="text-slate-400 text-[10px] uppercase">Typography</div>
            <div className="text-white font-bold">{brandKit?.typography || 'Inter / Outfit'}</div>
          </div>

          <div className="p-3 rounded-xl bg-white/5 space-y-1">
            <div className="text-slate-400 text-[10px] uppercase">Brand Voice</div>
            <div className="text-white font-semibold">{brandKit?.brandVoice || 'Authoritative & Direct Response'}</div>
          </div>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFileUpload(e.dataTransfer.files);
        }}
        className={`glass-card p-8 rounded-3xl border-2 border-dashed text-center space-y-2 transition-all relative ${
          dragActive ? 'border-brand-orange bg-brand-orange/10' : 'border-white/15 hover:border-brand-orange/40'
        }`}
      >
        <input
          type="file"
          multiple
          onChange={(e) => handleFileUpload(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <Upload className="w-8 h-8 text-brand-orange mx-auto" />
        <h4 className="text-sm font-bold text-white">
          {uploading ? `Uploading Media (${uploadProgress}%)...` : 'Drag & drop raw footage, images, or click to upload'}
        </h4>
        <p className="text-xs text-slate-400">Supports MP4, MOV, PNG, JPG, and Markdown files up to 500 MB</p>

        {uploading && (
          <div className="w-full max-w-xs mx-auto mt-2 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-orange transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Asset Library Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Multi-Media Asset Library ({filteredAssets.length})
          </h3>

          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets or tags..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#121216] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredAssets.map((ast) => (
            <div key={ast.id} className="glass-card p-4 rounded-2xl border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px]">
                    {ast.type}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-500 font-mono">{ast.size}</span>
                    <button
                      onClick={() => handleDelete(ast.id)}
                      disabled={deletingId === ast.id}
                      className="text-slate-500 hover:text-red-400 transition-colors p-0.5"
                      title="Delete Asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="font-bold text-xs text-white truncate">{ast.title}</h4>

                <div className="flex flex-wrap gap-1">
                  {(ast.tags || []).map((t: string, idx: number) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-slate-400 font-mono">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Video Preview & Creative Engine Button */}
              <button
                onClick={() => setSelectedVideoAsset(ast)}
                className="w-full mt-2 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-brand-orange/20 hover:border-brand-orange/40 text-slate-300 hover:text-white font-semibold text-xs transition-all flex items-center justify-center space-x-1"
              >
                <Play className="w-3.5 h-3.5 text-brand-orange" />
                <span>Preview & AI Video Engine →</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Video Preview & Timeline Modal */}
      {selectedVideoAsset && (
        <VideoPreviewModal
          isOpen={Boolean(selectedVideoAsset)}
          asset={selectedVideoAsset}
          onClose={() => setSelectedVideoAsset(null)}
          onAnalyzeMedia={async () => {
            if (onRefreshAssets) await onRefreshAssets();
          }}
        />
      )}
    </div>
  );
}
