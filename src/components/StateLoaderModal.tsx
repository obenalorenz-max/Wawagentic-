import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, FileJson2, Sparkles, Upload, X } from 'lucide-react';
import type { ScenarioPresetId } from '../types/pipeline';
import { SCENARIO_PRESETS } from '../data/ecosystemData';

interface StateLoaderModalProps {
  isOpen: boolean;
  activePreset: ScenarioPresetId;
  onClose: () => void;
  onSelectPreset: (presetId: ScenarioPresetId) => void;
  onFileSelected: (file: File) => void;
  onPasteJsonSubmitted: (rawJson: string) => void;
  errorMsg: string | null;
}

export function StateLoaderModal({
  isOpen,
  activePreset,
  onClose,
  onSelectPreset,
  onFileSelected,
  onPasteJsonSubmitted,
  errorMsg,
}: StateLoaderModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pastedJson, setPastedJson] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/35 backdrop-blur-[1.5px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="WAWAGENTIC State Loader"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[740px] rounded-2xl border-2 border-[#1F2937] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.22)] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <FileJson2 className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">
                Load WAWAGENTIC State or Switch Live Scenario
              </h2>
              <p className="text-xs text-[#64748B]">
                Test different business volumes instantly or inspect any custom *_state.json file.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close State Loader modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Option B: 3 One-Click Live Scenario Presets */}
          <section>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
              <h3 className="font-mono text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#334155]">
                One-Click Live Scenario Presets
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['normal', 'peak', 'surge'] as const).map((pid) => {
                const preset = SCENARIO_PRESETS[pid];
                const isSelected = activePreset === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => {
                      onSelectPreset(pid);
                      onClose();
                    }}
                    className={`rounded-xl border-2 p-3 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#1E40AF] bg-white border border-[#BFDBFE] px-1.5 py-0.5 rounded">
                          {preset.badge}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <div className="text-xs font-extrabold text-[#0F172A] pt-0.5">
                        {preset.label}
                      </div>
                    </div>
                    <p className="text-[11px] text-[#475569] leading-snug">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="border-t border-[#E5E7EB]" />

          {/* Option A: Upload .json file OR paste raw JSON */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="font-mono text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#334155]">
                Upload or Paste Pipeline State JSON
              </h3>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F2937] hover:bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Choose .json File</span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="paste-state-json" className="block text-xs font-semibold text-[#475569]">
                Or paste raw WAWAGENTIC *_state.json payload below:
              </label>
              <textarea
                id="paste-state-json"
                value={pastedJson}
                onChange={(e) => setPastedJson(e.target.value)}
                rows={4}
                placeholder='{"run_id": "demo_run_02", "steps": {"script_gen": {"status": "done"}, "elevenlabs_tts": {"status": "done"}}}'
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={pastedJson.trim().length === 0}
                  onClick={() => onPasteJsonSubmitted(pastedJson)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold cursor-pointer"
                >
                  Apply Pasted JSON
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
