import { useState, useEffect } from 'react';
import { Volume2, Square } from 'lucide-react';
import type { SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../services/speech';

interface SpeakButtonProps {
  text: string;
  language: SupportedLanguage;
  label?: string;
  compact?: boolean;
}

export function SpeakButton({ text, language, label, compact = false }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const t = TRANSLATIONS[language];
  const supported = isSpeechSynthesisSupported();

  useEffect(() => {
    return () => {
      if (speaking) {
        stopSpeaking();
      }
    };
  }, [speaking]);

  if (!supported) {
    return null;
  }

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakText(text, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? t.stopListening : label || t.listen}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer ${
        compact ? 'px-3 py-2' : 'px-4 py-2.5'
      } ${
        speaking
          ? 'bg-[#14532D] text-white border-[#14532D]'
          : 'bg-white text-[#14532D] border-[#14532D]/20 hover:bg-[#DCFCE7]/50'
      }`}
    >
      {speaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
      <span>{speaking ? t.stopListening : label || t.listen}</span>
    </button>
  );
}
