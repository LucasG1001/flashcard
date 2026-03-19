import React, { useState } from 'react';
import type { Flashcard } from '../types';

interface FlashCardProps {
  card: Flashcard;
  cardIndex: number;
  totalCards: number;
  onAnswer: (correct: boolean) => void;
  onClose: () => void;
  isSubmitting: boolean;
}

export const FlashCardComponent: React.FC<FlashCardProps> = ({
  card,
  cardIndex,
  totalCards,
  onAnswer,
  onClose,
  isSubmitting,
}) => {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => setRevealed(true);

  const handleAnswer = (correct: boolean) => {
    onAnswer(correct);
    setRevealed(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4">
      {/* Header */}
      <div className="w-full max-w-2xl mb-6 flex items-center justify-between">
        {/* Left side: Logo & Title */}
        <div className="flex items-center gap-3 space-x-2">
          <button 
            onClick={onClose}
            title="Fechar Sessão"
            className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2 border-l border-slate-700/50 pl-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.346.353A3.5 3.5 0 0115 18.5H9a3.5 3.5 0 01-2.192-.847l-.346-.353z" />
              </svg>
            </div>
            <span className="text-indigo-300 font-semibold text-sm tracking-wide uppercase hidden sm:block">FlashCards SRS</span>
          </div>
        </div>
        
        {/* Right side: Counter */}
        <div className="text-right">
          <p className="text-slate-400 text-xs uppercase tracking-wider">Card</p>
          <p className="text-white font-bold text-sm">{cardIndex + 1} / {totalCards}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-2xl mb-8">
        <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((cardIndex) / totalCards) * 100}%` }}
          />
        </div>
        <p className="text-slate-500 text-xs mt-2 text-right">
          {totalCards - cardIndex} restantes
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-2xl">
        {/* Question */}
        <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 shadow-2xl mb-4">
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-4">Pergunta</p>
          <p className="text-white text-xl md:text-2xl font-medium leading-relaxed">
            {card.question}
          </p>
          
          {/* Card stats */}
          <div className="flex gap-4 mt-6 pt-6 border-t border-slate-700/50">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Intervalo: <span className="text-slate-400 font-semibold">{card.interval}d</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 text-xs">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Repetições: <span className="text-slate-400 font-semibold">{card.repetition}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 text-xs">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              Facilidade: <span className="text-slate-400 font-semibold">{card.ease_factor.toFixed(1)}</span>
            </div>
          </div>
        </div>

        {/* Answer (revealed state) */}
        {revealed ? (
          <div className="animate-fade-in">
            <div className="bg-indigo-950/60 backdrop-blur-sm border border-indigo-700/40 rounded-2xl p-8 shadow-2xl mb-6">
              <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">Resposta</p>
              <p className="text-indigo-100 text-xl md:text-2xl font-medium leading-relaxed">
                {card.answer}
              </p>
            </div>

            {/* Action buttons */}
            <div className="animate-slide-up flex gap-4">
              <button
                onClick={() => handleAnswer(false)}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/60 text-rose-400 hover:text-rose-300 font-semibold py-4 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Errei
              </button>
              <button
                onClick={() => handleAnswer(true)}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-500/60 text-emerald-400 hover:text-emerald-300 font-semibold py-4 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Acertei
              </button>
            </div>
          </div>
        ) : (
          /* Reveal button */
          <button
            onClick={handleReveal}
            className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 group"
          >
            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Revelar Resposta
          </button>
        )}
      </div>

      {/* Loading overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center">
          <div className="bg-slate-800 rounded-xl p-6 flex items-center gap-4 shadow-2xl">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-white font-medium">Salvando...</span>
          </div>
        </div>
      )}
    </div>
  );
};
