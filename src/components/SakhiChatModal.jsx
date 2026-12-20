import React, { useEffect, useRef } from 'react';
import { Send, BookOpen, AlertTriangle, MapPin } from 'lucide-react';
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const title =
    mode === 'girl' ? 'Sakhi Companion (Girl Mode)' : 'Sakhi Companion (Woman Mode)';
  const subtitle =
    mode === 'girl'
      ? 'Confidential • WHO & NHM Reference'
      : 'Confidential • WHO & NHM Maternal Reference';

  return (
    <div className="space-y-3.5">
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
                  <span>{msg.lang === 'hinglish' ? 'Safety Alert — Dhyan Dein' : 'Safety Alert — Prompt Care'}</span>
                </div>
              )}

              <div>{renderFormattedText(msg.text)}</div>

              {msg.isHighRisk && onOpenReferral && (
                <button
                  type="button"
                  onClick={onOpenReferral}
                  className="mt-2.5 w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-[12px] font-semibold text-[11px] flex items-center justify-center space-x-1.5 transition-all"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{msg.lang === 'hinglish' ? 'Smart Referral Kholein' : 'Open Smart Referral'}</span>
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
                  {msg.lang === 'hinglish'
                    ? 'General wellness info • Diagnosis nahi — doctor se confirm karein'
                    : 'General wellness info • Not a diagnosis — consult a doctor'}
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

      {/* Input Form */}
      <form onSubmit={onSendMessage} className="flex items-center space-x-2">
        <input
          type="text"
          placeholder="Ask Sakhi in English or Hinglish..."
          value={inputMessage}
          disabled={isTyping}
          onChange={(e) => setInputMessage(e.target.value)}
          className="flex-1 px-4 py-3 bg-[#F7EAF8] text-xs rounded-[16px] outline-none text-[#4A2C5A] placeholder-[#4A2C5A]/50 border border-transparent focus:border-[#4A2C5A]/30 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isTyping || !inputMessage.trim()}
          className="p-3 bg-[#4A2C5A] text-white rounded-[16px] hover:bg-[#382144] disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
