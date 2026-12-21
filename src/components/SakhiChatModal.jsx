import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  BookOpen,
  AlertTriangle,
  MapPin,
  Mic,
  MicOff,
  Volume2,
  VolumeX
} from 'lucide-react';
import SakhiLogo from './SakhiLogo';

/**
 * Safely renders simple inline markdown (**bold** and *italic*) without dangerouslySetInnerHTML.
 */
function renderFormattedText(text) {
  const parts = (text || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/**
 * Removes markdown tokens and decorative symbols so TTS reads responses naturally.
 */
function cleanTextForSpeech(text) {
  return (text || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/[`#_~]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveSpeechLang(msg) {
  const text = msg?.text || '';
  if (/[\u0900-\u097F]/.test(text) || msg?.lang === 'hi' || msg?.lang === 'hinglish') {
    return 'hi-IN';
  }
  return 'en-IN';
}

function pickBestVoice(voices, targetLang) {
  if (!voices || voices.length === 0) return null;
  const lowerTarget = targetLang.toLowerCase();
  const prefix = lowerTarget.split('-')[0];

  const exactMatch = voices.find((v) => v.lang.toLowerCase() === lowerTarget);
  if (exactMatch) return exactMatch;

  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (prefixMatch) return prefixMatch;

  if (lowerTarget === 'en-in') {
    return voices.find((v) => v.lang.toLowerCase().startsWith('en')) || null;
  }

  return null;
}

const VOICE_LANG_OPTIONS = [
  { code: 'en-IN', label: 'EN' },
  { code: 'hi-IN', label: 'हिंदी' }
];

export default function SakhiChatModal({
  mode = 'girl',
  chatMessages,
  inputMessage,
  setInputMessage,
  isTyping = false,
  onSendMessage,
  onOpenReferral,
  suggestions = []
}) {
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const latestTranscriptRef = useRef('');
  const autoSentRef = useRef(false);
  const pendingAutoSpeakRef = useRef(false);
  const lastAutoSpokenIdxRef = useRef(-1);

  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);

  const hasSpeechRecognition =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const hasSpeechSynthesis =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping, isListening]);

  // Load browser TTS voices (often populated asynchronously)
  useEffect(() => {
    if (!hasSpeechSynthesis) return;

    const loadVoices = () => {
      setAvailableVoices(window.speechSynthesis.getVoices() || []);
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [hasSpeechSynthesis]);

  // Clean up mic and TTS playback when modal closes/unmounts
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors on cleanup
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (!hasSpeechSynthesis) return;
    window.speechSynthesis.cancel();
    setSpeakingIndex(null);
  };

  const speakMessage = (msg, idx) => {
    if (!hasSpeechSynthesis) {
      setVoiceError('Voice playback isn’t supported in this browser. Try Chrome or Edge.');
      return;
    }

    setVoiceError('');
    window.speechSynthesis.cancel();

    const cleanText = cleanTextForSpeech(msg.text);
    if (!cleanText) return;

    const targetLang = resolveSpeechLang(msg);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate = 0.96;
    utterance.pitch = 1.02;

    const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
    const matchedVoice = pickBestVoice(voices, targetLang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => {
      setSpeakingIndex(null);
      setVoiceError('Could not play the voice reply right now. You can still read it above.');
    };

    setSpeakingIndex(idx);
    window.speechSynthesis.speak(utterance);
  };

  // Automatically read Sakhi's reply aloud after a voice-initiated message
  useEffect(() => {
    if (!pendingAutoSpeakRef.current || !hasSpeechSynthesis || chatMessages.length === 0) return;
    const lastIdx = chatMessages.length - 1;
    const lastMsg = chatMessages[lastIdx];
    if (lastMsg.sender === 'sakhi' && lastIdx > lastAutoSpokenIdxRef.current) {
      pendingAutoSpeakRef.current = false;
      lastAutoSpokenIdxRef.current = lastIdx;
      speakMessage(lastMsg, lastIdx);
    }
  });

  const handleToggleSpeak = (msg, idx) => {
    if (speakingIndex === idx) {
      stopSpeaking();
      return;
    }
    speakMessage(msg, idx);
  };

  const handleToggleListening = () => {
    setVoiceError('');

    if (!hasSpeechRecognition) {
      setVoiceError('Voice input isn’t supported in this browser. Try Chrome or Edge, or type below.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        setIsListening(false);
      }
      return;
    }

    // Stop any playing TTS so the mic doesn't transcribe Sakhi's own voice
    stopSpeaking();

    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = voiceLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    latestTranscriptRef.current = '';
    autoSentRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError('');
    };

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const chunk = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalText += chunk;
        } else {
          interimText += chunk;
        }
      }

      const combined = (finalText || interimText).trim();
      if (combined) {
        latestTranscriptRef.current = combined;
        setInputMessage(combined);
      }

      if (finalText.trim() && !autoSentRef.current) {
        autoSentRef.current = true;
        pendingAutoSpeakRef.current = true;
        onSendMessage(null, finalText.trim());
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone access was denied. Please allow mic permission in your browser settings.');
      } else if (event.error === 'no-speech') {
        setVoiceError('I couldn’t hear anything — tap the mic and try speaking clearly again.');
      } else if (event.error === 'audio-capture') {
        setVoiceError('No microphone was found. Please check your device mic and try again.');
      } else if (event.error === 'aborted') {
        // User stopped manually; no error banner needed
      } else {
        setVoiceError('Voice input had trouble starting. You can try again or type your message.');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      const leftover = latestTranscriptRef.current.trim();
      if (leftover && !autoSentRef.current) {
        autoSentRef.current = true;
        pendingAutoSpeakRef.current = true;
        onSendMessage(null, leftover);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start the microphone. Please try again.');
    }
  };

  const title =
    mode === 'girl' ? 'Sakhi Companion (Girl Mode)' : 'Sakhi Companion (Woman Mode)';
  const subtitle =
    mode === 'girl'
      ? 'Confidential • WHO & NHM Reference'
      : 'Confidential • WHO & NHM Maternal Reference';

  const getAlertLabel = (lang) => {
    if (lang === 'hi') return 'सुरक्षा सूचना — ध्यान दें';
    if (lang === 'hinglish') return 'Safety Alert — Dhyan Dein';
    return 'Safety Alert — Prompt Care';
  };

  const getReferralLabel = (lang) => {
    if (lang === 'hi') return 'स्मार्ट रेफरल खोलें';
    if (lang === 'hinglish') return 'Smart Referral Kholein';
    return 'Open Smart Referral';
  };

  const getGeneralNote = (lang) => {
    if (lang === 'hi') return 'सामान्य स्वास्थ्य जानकारी • निदान नहीं — डॉक्टर से पुष्टि करें';
    if (lang === 'hinglish') return 'General wellness info • Diagnosis nahi — doctor se confirm karein';
    return 'General wellness info • Not a diagnosis — consult a doctor';
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center space-x-3 border-b border-[#F7EAF8] pb-3 pr-7">
        <SakhiLogo size="small" />
        <div className="min-w-0">
          <h3 className="font-brand text-xl text-[#4A2C5A] leading-tight">{title}</h3>
          <p className="text-[11px] text-[#4A2C5A]/70">{subtitle}</p>
        </div>
      </div>

      {/* Message List */}
      <div className="h-64 overflow-y-auto space-y-3 p-3 bg-[#F7EAF8] rounded-[20px]">
        {chatMessages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] p-3.5 rounded-[18px] text-xs font-sans leading-relaxed whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-[#4A2C5A] text-white rounded-tr-none'
                  : msg.isHighRisk
                    ? 'bg-rose-50 text-rose-950 rounded-tl-none shadow-sm border border-rose-200'
                    : 'bg-white text-[#4A2C5A] rounded-tl-none shadow-sm border border-[#4A2C5A]/5'
              }`}
            >
              {msg.isHighRisk && (
                <div className="flex items-center space-x-1.5 text-rose-700 font-bold text-[11px] mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{getAlertLabel(msg.lang)}</span>
                </div>
              )}

              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">{renderFormattedText(msg.text)}</div>
                {msg.sender === 'sakhi' && hasSpeechSynthesis && (
                  <button
                    type="button"
                    onClick={() => handleToggleSpeak(msg, idx)}
                    title={speakingIndex === idx ? 'Stop voice playback' : 'Listen to reply'}
                    aria-label={speakingIndex === idx ? 'Stop voice playback' : 'Listen to reply'}
                    className={`shrink-0 p-1.5 rounded-full transition-all ${
                      speakingIndex === idx
                        ? 'bg-[#4A2C5A] text-white animate-pulse'
                        : 'bg-[#F7EAF8] text-[#4A2C5A]/75 hover:text-[#4A2C5A] hover:bg-[#edd4ee]'
                    }`}
                  >
                    {speakingIndex === idx ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>

              {msg.isHighRisk && onOpenReferral && (
                <button
                  type="button"
                  onClick={onOpenReferral}
                  className="mt-2.5 w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-[12px] font-semibold text-[11px] flex items-center justify-center space-x-1.5 transition-all"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{getReferralLabel(msg.lang)}</span>
                </button>
              )}

              {msg.source && (
                <div className="mt-2 pt-1.5 border-t border-[#4A2C5A]/10 flex items-start space-x-1 text-[10px] text-[#4A2C5A]/65">
                  <BookOpen className="w-3 h-3 shrink-0 mt-0.5" />
                  <span>Source: {msg.source}</span>
                </div>
              )}

              {!msg.source && msg.isGeneralGuidance && (
                <div className="mt-2 pt-1.5 border-t border-[#4A2C5A]/10 text-[10px] text-[#4A2C5A]/60">
                  {getGeneralNote(msg.lang)}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white text-[#4A2C5A]/75 rounded-[18px] rounded-tl-none px-4 py-3 text-xs shadow-sm border border-[#4A2C5A]/5 flex items-center space-x-1.5">
              <span>Sakhi is thinking</span>
              <span className="inline-flex space-x-0.5">
                <span className="w-1.5 h-1.5 bg-[#4A2C5A]/50 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#4A2C5A]/50 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-[#4A2C5A]/50 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((tip) => (
            <button
              key={tip}
              type="button"
              onClick={() => setInputMessage(tip)}
              className="text-[11px] bg-[#F7EAF8] hover:bg-[#edd4ee] text-[#4A2C5A] px-2.5 py-1 rounded-full transition-all"
            >
              {tip}
            </button>
          ))}
        </div>
      )}

      {/* Voice Status & Language Selector Row */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="min-w-0 flex items-center space-x-2">
          {isListening ? (
            <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-rose-600">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>Listening ({voiceLang === 'hi-IN' ? 'हिंदी' : 'EN'})...</span>
            </span>
          ) : (
            <span className="text-[10px] text-[#4A2C5A]/60">Voice input language:</span>
          )}
        </div>

        <div
          className="inline-flex items-center bg-[#F7EAF8] p-0.5 rounded-[10px] border border-[#4A2C5A]/10 shrink-0"
          role="group"
          aria-label="Voice recognition language"
        >
          {VOICE_LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              disabled={isListening}
              onClick={() => {
                setVoiceLang(opt.code);
                setVoiceError('');
              }}
              className={`px-2 py-0.5 rounded-[8px] text-[10px] font-semibold transition-all disabled:opacity-60 ${
                voiceLang === opt.code
                  ? 'bg-[#4A2C5A] text-white shadow-sm'
                  : 'text-[#4A2C5A]/75 hover:text-[#4A2C5A]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Friendly Voice Error Message */}
      {voiceError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-[14px] px-3 py-2 text-[11px] leading-snug">
          {voiceError}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={onSendMessage} className="flex items-center space-x-2">
        <input
          type="text"
          placeholder={
            isListening
              ? 'Speak clearly — listening now...'
              : 'Ask Sakhi in English, Hinglish, or हिंदी...'
          }
          value={inputMessage}
          disabled={isTyping}
          onChange={(e) => setInputMessage(e.target.value)}
          className={`flex-1 min-w-0 px-4 py-3 bg-[#F7EAF8] text-xs rounded-[16px] outline-none text-[#4A2C5A] placeholder-[#4A2C5A]/50 border transition-all disabled:opacity-60 ${
            isListening ? 'border-rose-300 bg-rose-50/60' : 'border-transparent focus:border-[#4A2C5A]/30'
          }`}
        />
        <button
          type="button"
          onClick={handleToggleListening}
          disabled={isTyping}
          title={isListening ? 'Stop listening' : 'Speak your message'}
          aria-label={isListening ? 'Stop listening' : 'Speak your message'}
          className={`p-3 rounded-[16px] shrink-0 transition-all disabled:opacity-50 ${
            isListening
              ? 'bg-rose-600 text-white shadow-md animate-pulse hover:bg-rose-700'
              : 'bg-[#F7EAF8] text-[#4A2C5A] hover:bg-[#edd4ee] border border-[#4A2C5A]/15'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
        <button
          type="submit"
          disabled={isTyping || !inputMessage.trim()}
          aria-label="Send message"
          className="p-3 bg-[#4A2C5A] text-white rounded-[16px] hover:bg-[#382144] disabled:opacity-50 shrink-0 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
