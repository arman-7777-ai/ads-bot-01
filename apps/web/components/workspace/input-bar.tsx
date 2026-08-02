import React, { useState, useRef } from 'react';
import { Paperclip, Mic, Send, X, FileText } from 'lucide-react';

export interface IInputBarProps {
  loading: boolean;
  onSendMessage: (prompt: string, files?: File[]) => void;
}

export function InputBar({ loading, onSendMessage }: IInputBarProps) {
  const [prompt, setPrompt] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || loading) return;

    onSendMessage(prompt.trim(), attachedFiles);
    setPrompt('');
    setAttachedFiles([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setAttachedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-4 border-t border-white/10 bg-[#0d0d10] backdrop-blur-md shrink-0">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-2">
        {/* Attached Files List */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            {attachedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center space-x-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-300 font-mono"
              >
                <FileText className="w-3.5 h-3.5 text-brand-orange" />
                <span className="truncate max-w-[150px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-slate-500 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="relative flex items-center bg-[#121216] border border-slate-800 rounded-2xl p-2 focus-within:border-brand-orange transition-colors">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            multiple
            className="hidden"
          />

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask METAOS AI Copilot anything... (Enter to send)"
            className="flex-1 px-4 py-2.5 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
          />

          <div className="flex items-center space-x-2 pr-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
              title="Attach File"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              type="button"
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
              title="Voice Input"
            >
              <Mic className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="p-2.5 bg-gradient-to-r from-brand-orange to-brand-warm hover:from-brand-darkOrange hover:to-brand-orange text-white rounded-xl shadow-orange-sm transition-all disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center px-2 text-[10px] text-slate-500">
          <span>METAOS Enterprise Engine v1.0</span>
          <span>Press Enter to send • ⌘K for search • ⌘⇧E for logs</span>
        </div>
      </form>
    </div>
  );
}
