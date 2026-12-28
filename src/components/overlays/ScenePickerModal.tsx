import React, { useEffect, useRef, useState } from 'react';
import { X, Shuffle, Upload, Trash2, Check, RotateCcw } from 'lucide-react';
import { CalmScene, SceneSurfaceId } from '../../hooks/useCalmBackgrounds';

interface ScenePickerModalProps {
  open: boolean;
  surfaceLabel: string;
  surfaceId: SceneSurfaceId;
  activeSceneId: string;
  scenes: CalmScene[];
  onClose: () => void;
  onSelect: (sceneId: string) => void;
  onShuffle: () => void;
  onApplyToAll: (sceneId: string) => void;
  onReset: () => void;
  onUpload: (file: File) => Promise<{ ok: true; scene: CalmScene } | { ok: false; error: string }>;
  onRemoveCustom: (sceneId: string) => void;
}

export function ScenePickerModal({
  open,
  surfaceLabel,
  activeSceneId,
  scenes,
  onClose,
  onSelect,
  onShuffle,
  onApplyToAll,
  onReset,
  onUpload,
  onRemoveCustom,
}: ScenePickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setUploading(true);
    const result = await onUpload(file);
    setUploading(false);
    if (!result.ok) {
      setError(result.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Choose background scene for ${surfaceLabel}`}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-white dark:bg-[#131918] text-[#111417] dark:text-[#F1F5F3] border border-[#E2E5E8] dark:border-[#232D2B] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#ECEEF0] dark:border-[#232D2B] flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-[#1E5E4B] dark:text-[#7EC0AA]">
              Background scene · {surfaceLabel}
            </p>
            <h2 className="text-[19px] font-bold tracking-tight mt-0.5">
              Choose or add your calm backdrop
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close background picker"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#555D66] dark:text-[#98A6A2] hover:bg-[#F2F4F5] dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action bar */}
        <div className="px-6 py-3.5 bg-[#FAFBFB] dark:bg-[#0F1514] border-b border-[#ECEEF0] dark:border-[#232D2B] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onShuffle}
            className="h-9 px-3.5 rounded-xl bg-[#1E5E4B] hover:bg-[#154336] dark:bg-[#7EC0AA] dark:hover:bg-[#95CEBA] text-white dark:text-[#0B0F0E] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Jumble scene
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="h-9 px-3.5 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:border-[#1E5E4B] dark:hover:border-[#7EC0AA] cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Optimizing…' : 'Upload your photo'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => onApplyToAll(activeSceneId)}
            className="h-9 px-3 rounded-xl text-[12px] font-medium text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white cursor-pointer"
          >
            Use on all rituals
          </button>

          <button
            type="button"
            onClick={onReset}
            className="h-9 px-2.5 ml-auto text-[12px] font-medium text-[#66707A] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Default
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 rounded-xl bg-[#FDF2F2] dark:bg-[#2B1717] border border-[#F5C2C2] dark:border-[#5C2929] px-4 py-2.5 text-[12.5px] text-[#8B2323] dark:text-[#F4A6A6]">
            {error}
          </div>
        )}

        {/* Scene Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {scenes.map((scene) => {
              const selected = scene.id === activeSceneId;
              return (
                <div key={scene.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(scene.id)}
                    className={`w-full text-left rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#1E5E4B] dark:border-[#7EC0AA] ring-2 ring-[#1E5E4B]/25 dark:ring-[#7EC0AA]/30'
                        : 'border-[#E2E5E8] dark:border-[#232D2B] hover:border-[#1E5E4B]/50'
                    }`}
                  >
                    <div className="relative h-24 w-full bg-[#16201E] overflow-hidden">
                      <img
                        src={scene.src}
                        alt={scene.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      {selected && (
                        <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white text-[#1E5E4B] flex items-center justify-center shadow-sm">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      )}
                      <span className="absolute bottom-2 left-2.5 right-2.5 text-[12px] font-semibold text-white truncate">
                        {scene.label}
                      </span>
                    </div>
                  </button>

                  {scene.custom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveCustom(scene.id);
                      }}
                      aria-label={`Remove ${scene.label}`}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/65 text-white hover:bg-[#8B2323] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[11.5px] text-[#66707A] dark:text-[#98A6A2] mt-5 text-center">
            Uploaded photos stay privately on your device inside browser storage and are resized automatically for fast loading.
          </p>
        </div>
      </div>
    </div>
  );
}
