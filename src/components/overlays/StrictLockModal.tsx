import React, { useEffect, useState } from 'react';
import { Lock, X, Delete } from 'lucide-react';
import { useDetox } from '../../context/DetoxContext';

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function StrictLockModal() {
  const {
    state,
    strictLockRemainingSeconds,
    unlockModalOpen,
    closeUnlockModal,
    releaseStrictLock,
  } = useDetox();
  const { strictLock } = state;

  const [pinInput, setPinInput] = useState('');
  const [phraseInput, setPhraseInput] = useState('');
  const [cooldownLeft, setCooldownLeft] = useState(strictLock.delaySeconds);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!unlockModalOpen) return;
    setPinInput('');
    setPhraseInput('');
    setError(null);
    setCooldownLeft(strictLock.delaySeconds);
  }, [unlockModalOpen, strictLock.delaySeconds]);

  useEffect(() => {
    if (!unlockModalOpen || strictLock.overrideMethod !== 'delay') return;
    if (cooldownLeft <= 0) return;
    const t = setInterval(() => setCooldownLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [unlockModalOpen, strictLock.overrideMethod, cooldownLeft]);

  if (!unlockModalOpen) return null;

  const handlePinKey = (k: string) => {
    setError(null);
    if (k === 'del') {
      setPinInput((p) => p.slice(0, -1));
      return;
    }
    if (pinInput.length >= 4) return;
    const next = pinInput + k;
    setPinInput(next);
    if (next.length === 4) {
      if (next === strictLock.pin) {
        releaseStrictLock();
      } else {
        setError('Incorrect PIN. Take a breath and try again.');
        setTimeout(() => setPinInput(''), 350);
      }
    }
  };

  const handlePhraseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phraseInput.trim().toLowerCase() === strictLock.phrase.trim().toLowerCase()) {
      releaseStrictLock();
    } else {
      setError('Type the exact commitment phrase to unlock.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Strict lock override"
      onClick={closeUnlockModal}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] p-7 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#E8F1ED] dark:bg-[#182A24] text-[#1E5E4B] dark:text-[#7EC0AA] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={closeUnlockModal}
            className="p-2 rounded-lg text-[#66707A] dark:text-[#98A6A2] hover:bg-[#F4F5F6] dark:hover:bg-white/5 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2 className="text-[22px] font-bold tracking-tight mt-5">Strict lock is active</h2>
        <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-1.5 leading-relaxed tabular-nums">
          {strictLockRemainingSeconds > 0
            ? `Your rules remain protected for another ${formatCountdown(strictLockRemainingSeconds)}.`
            : 'Complete the override check to modify your shield rules.'}
        </p>

        {strictLock.overrideMethod === 'pin' && (
          <div className="mt-6">
            <div className="flex justify-center gap-4 mb-6">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                    i < pinInput.length
                      ? 'bg-[#1E5E4B] dark:bg-[#7EC0AA] border-[#1E5E4B] dark:border-[#7EC0AA]'
                      : 'border-[#CBD1D8] dark:border-[#34423E]'
                  }`}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, idx) =>
                k === '' ? (
                  <div key={idx} />
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePinKey(k)}
                    className="h-12 rounded-xl bg-[#F4F5F6] dark:bg-[#1B2422] text-[16px] font-mono font-semibold hover:bg-[#E8EBEE] dark:hover:bg-[#24302D] flex items-center justify-center cursor-pointer"
                  >
                    {k === 'del' ? <Delete className="w-4 h-4" /> : k}
                  </button>
                )
              )}
            </div>
            <p className="text-[11px] text-[#7C8590] dark:text-[#7E8E89] text-center mt-4">
              Default PIN: <span className="font-mono">{strictLock.pin}</span>
            </p>
          </div>
        )}

        {strictLock.overrideMethod === 'phrase' && (
          <form onSubmit={handlePhraseSubmit} className="mt-6 space-y-4">
            <div className="rounded-xl bg-[#F4F5F6] dark:bg-[#1B2422] px-4 py-3 text-[13px] font-medium text-[#111417] dark:text-[#E5ECE9]">
              “{strictLock.phrase}”
            </div>
            <input
              type="text"
              value={phraseInput}
              onChange={(e) => {
                setPhraseInput(e.target.value);
                setError(null);
              }}
              placeholder="Type the phrase above to release..."
              className="w-full h-11 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#0E1413] px-4 text-[13px] focus:outline-none focus:border-[#1E5E4B] dark:focus:border-[#7EC0AA]"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[13px] font-semibold cursor-pointer"
            >
              Release strict lock
            </button>
          </form>
        )}

        {strictLock.overrideMethod === 'delay' && (
          <div className="mt-6 text-center space-y-5">
            <div className="py-5 rounded-2xl bg-[#F4F5F6] dark:bg-[#1B2422]">
              <p className="text-[40px] font-mono font-semibold tabular-nums text-[#1E5E4B] dark:text-[#7EC0AA]">
                {cooldownLeft}s
              </p>
              <p className="text-[12px] text-[#66707A] dark:text-[#98A6A2] mt-1">
                {cooldownLeft > 0 ? 'Cooling-off pause in progress' : 'Wait complete'}
              </p>
            </div>
            <button
              type="button"
              disabled={cooldownLeft > 0}
              onClick={releaseStrictLock}
              className="w-full h-11 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[13px] font-semibold disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              {cooldownLeft > 0 ? `Unlock in ${cooldownLeft}s` : 'Release strict lock'}
            </button>
          </div>
        )}

        {error && (
          <p className="text-[12px] text-[#8B3A35] dark:text-[#E59893] mt-3 text-center">{error}</p>
        )}

        <button
          type="button"
          onClick={closeUnlockModal}
          className="w-full mt-3 py-2.5 text-[13px] font-medium text-[#1E5E4B] dark:text-[#7EC0AA] cursor-pointer"
        >
          Keep rules locked
        </button>
      </div>
    </div>
  );
}
