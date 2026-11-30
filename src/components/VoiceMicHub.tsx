import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import type { SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { createVoiceRecognizer, isSpeechRecognitionSupported } from '../services/speech';
import { SpeakButton } from './SpeakButton';

interface VoiceMicHubProps {
  mode: 'worker' | 'employer';
  uiLanguage: SupportedLanguage;
  transcript: string;
  onTranscriptChange: (val: string) => void;
  onSubmitTranscript: (speechLang: SupportedLanguage) => void;
  isProcessing: boolean;
}

const SPEECH_LANGS: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'en', label: 'English (IN)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
];

export function VoiceMicHub({
  mode,
  uiLanguage,
  transcript,
  onTranscriptChange,
  onSubmitTranscript,
  isProcessing,
}: VoiceMicHubProps) {
  const t = TRANSLATIONS[uiLanguage];
  const [speechLang, setSpeechLang] = useState<SupportedLanguage>(uiLanguage);
  const [isRecording, setIsRecording] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const recognizerRef = useRef<{ start: () => void; stop: () => void } | null>(null);
  const sttSupported = isSpeechRecognitionSupported();

  useEffect(() => {
    setSpeechLang(uiLanguage);
  }, [uiLanguage]);

  useEffect(() => {
    if (!isRecording) {
      setSecondsElapsed(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      recognizerRef.current?.stop();
    };
  }, []);

  const handleToggleMic = () => {
    setMicError(null);
    if (isRecording) {
      recognizerRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!sttSupported) {
      setMicError(t.voiceUnsupported);
      return;
    }

    const baseText = transcript.trim();
    const recognizer = createVoiceRecognizer({
      language: speechLang,
      onInterim: (spoken) => {
        const combined = baseText ? `${baseText} ${spoken}`.trim() : spoken;
        onTranscriptChange(combined);
      },
      onFinal: (spoken) => {
        const combined = baseText ? `${baseText} ${spoken}`.trim() : spoken;
        onTranscriptChange(combined);
      },
      onError: (errCode) => {
        setIsRecording(false);
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          setMicError(t.voiceMicDenied);
        } else if (errCode !== 'aborted' && errCode !== 'no-speech') {
          setMicError(t.voiceUnsupported);
        }
      },
      onEnd: () => {
        setIsRecording(false);
      },
    });

    if (!recognizer) {
      setMicError(t.voiceUnsupported);
      return;
    }

    try {
      recognizerRef.current = recognizer;
      recognizer.start();
      setIsRecording(true);
    } catch {
      setIsRecording(false);
      setMicError(t.voiceUnsupported);
    }
  };

  const handleRetry = () => {
    if (isRecording) {
      recognizerRef.current?.stop();
      setIsRecording(false);
    }
    setMicError(null);
    onTranscriptChange('');
  };

  const examplePhrase =
    mode === 'worker'
      ? TRANSLATIONS[speechLang].workerExamplePhrase
      : TRANSLATIONS[speechLang].employerExamplePhrase;

  const title = mode === 'worker' ? t.voiceSpeakTitleWorker : t.voiceSpeakTitleEmployer;
  const placeholder = mode === 'worker' ? t.voicePlaceholderWorker : t.voicePlaceholderEmployer;
  const submitLabel = mode === 'worker' ? t.voiceSearchBtn : t.voiceExtractBtn;

  return (
    <section className="rounded-3xl bg-white border border-[#14532D]/15 p-5 sm:p-8 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#14532D]/10">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111C14]">{title}</h2>
          <p className="text-sm sm:text-base text-[#3F5345] mt-1">{t.voiceWisprHint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SpeakButton text={`${title}. ${examplePhrase}`} language={speechLang} compact />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 pt-6 items-center">
        {/* Microphone visual focus column */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-[#F2EFE6] rounded-xl mb-5">
            {SPEECH_LANGS.map((lang) => (
              <button
                key={lang.code}
                type="button"
                disabled={isRecording}
                onClick={() => setSpeechLang(lang.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[36px] whitespace-nowrap cursor-pointer ${
                  speechLang === lang.code
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#2D4233] hover:bg-white disabled:opacity-50'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleMic}
            aria-label={isRecording ? t.voiceStopMic : t.voiceStartMic}
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D] ${
              isRecording
                ? 'bg-[#B91C1C] text-white shadow-[#B91C1C]/25'
                : 'bg-[#14532D] hover:bg-[#166534] text-white shadow-[#14532D]/25'
            }`}
          >
            {isRecording ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-4 border-[#DC2626]/40 animate-ping"
              />
            ) : null}
            {isRecording ? <MicOff className="w-11 h-11" /> : <Mic className="w-11 h-11" />}
          </button>

          <div className="mt-4">
            <p className="text-base font-bold text-[#111C14]">
              {isRecording ? (
                <span className="text-[#B91C1C]">
                  {t.voiceRecording} · <span className="font-tabular">{secondsElapsed}s</span>
                </span>
              ) : (
                t.voiceStartMic
              )}
            </p>
            {!sttSupported && !micError ? (
              <p className="text-xs text-[#6B5A28] mt-1.5 max-w-xs">{t.voiceUnsupported}</p>
            ) : null}
            {micError ? <p className="text-xs font-medium text-[#B91C1C] mt-1.5 max-w-xs">{micError}</p> : null}
          </div>

          <button
            type="button"
            onClick={() => onTranscriptChange(examplePhrase)}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF6F0] hover:bg-[#DCFCE7] text-xs font-semibold text-[#14532D] transition-colors min-h-[40px] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.voiceTapExample}</span>
          </button>
        </div>

        {/* Editable Transcript + Wispr Flow Dictation Column */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`voice-transcript-${mode}`} className="text-sm font-semibold text-[#111C14]">
              {t.voiceTranscriptLabel}
            </label>
            {transcript ? (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F5345] hover:text-[#14532D] px-2.5 py-1.5 rounded-lg hover:bg-[#F2EFE6] min-h-[36px] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.voiceRetry}</span>
              </button>
            ) : null}
          </div>

          <textarea
            id={`voice-transcript-${mode}`}
            rows={4}
            value={transcript}
            onChange={(e) => onTranscriptChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-2xl border border-[#14532D]/20 bg-[#FAF8F3] px-4 py-3.5 text-base text-[#111C14] placeholder:text-[#5F7164] focus:outline-none focus:border-[#14532D] focus:bg-white transition-colors resize-y"
          />

          <p className="text-xs text-[#4B5E50]">
            &ldquo;{examplePhrase}&rdquo;
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
            <button
              type="button"
              disabled={isProcessing || transcript.trim().length < 2}
              onClick={() => onSubmitTranscript(speechLang)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-45 text-white text-base font-semibold transition-colors min-h-[48px] whitespace-nowrap cursor-pointer"
            >
              <span>{isProcessing ? t.voiceProcessing : submitLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
