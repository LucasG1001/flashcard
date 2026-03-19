import React, { useState, useEffect, useCallback } from 'react';
import type { Flashcard } from '../types';
import { getTodaysCards, reviewCard, addCard, generateAnswer } from '../api';
import { FlashCardComponent } from './FlashCard';

type SessionState = 'loading' | 'error' | 'idle' | 'studying' | 'done' | 'adding';

interface ReviewStats {
  correct: number;
  wrong: number;
}

export const StudySession: React.FC = () => {
  const [sessionState, setSessionState] = useState<SessionState>('loading');
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stats, setStats] = useState<ReviewStats>({ correct: 0, wrong: 0 });
  const [errorMsg, setErrorMsg] = useState('');
  
  // States for adding new card
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [isSavingCard, setIsSavingCard] = useState(false);
  const [isGeneratingAnswer, setIsGeneratingAnswer] = useState(false);

  const fetchCards = useCallback(async () => {
    setSessionState('loading');
    setCurrentIndex(0);
    setStats({ correct: 0, wrong: 0 });
    try {
      const todayCards = await getTodaysCards();
      setCards(todayCards);
      setSessionState('idle'); // Always start at idle so user can choose to start or add new cards
    } catch (err) {
      console.error('Erro ao buscar cards:', err);
      setErrorMsg('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
      setSessionState('error');
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const handleAnswer = async (correct: boolean) => {
    const card = cards[currentIndex];
    if (!card || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await reviewCard(card.id, correct);
      setStats((prev) => ({
        correct: prev.correct + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
      }));

      const nextIndex = currentIndex + 1;
      if (nextIndex >= cards.length) {
        setSessionState('done');
      } else {
        setCurrentIndex(nextIndex);
      }
    } catch (err) {
      console.error('Erro ao salvar revisão:', err);
      setErrorMsg('Erro ao salvar a revisão. Tente novamente.');
      setSessionState('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitNewCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    
    setIsSavingCard(true);
    try {
      await addCard(newQuestion, newAnswer);
      setNewQuestion('');
      setNewAnswer('');
      // After adding, fetch cards again to see if the new card is due (it will be, since it's new)
      await fetchCards();
    } catch (err) {
      console.error('Erro ao adicionar card:', err);
      setErrorMsg('Erro ao criar card. Tente novamente.');
      setSessionState('error');
    } finally {
      setIsSavingCard(false);
    }
  };

  const handleGenerateAnswer = async () => {
    if (!newQuestion.trim()) return;
    setIsGeneratingAnswer(true);
    try {
      const generated = await generateAnswer(newQuestion);
      setNewAnswer(generated);
    } catch (err) {
      console.error('Erro na IA:', err);
      // Fallback behavior if AI fails doesn't crash the app, just alerts
      alert('Não foi possível gerar a resposta com a IA no momento.');
    } finally {
      setIsGeneratingAnswer(false);
    }
  };

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (sessionState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 font-medium">Carregando seus cards...</p>
        </div>
      </div>
    );
  }

  // ─── Error ─────────────────────────────────────────────────────────────────
  if (sessionState === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800/60 backdrop-blur-sm border border-rose-700/40 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-white text-xl font-bold mb-2">Algo deu errado</h2>
          <p className="text-slate-400 text-sm mb-6">{errorMsg}</p>
          <button
            onClick={fetchCards}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  // ─── Idle (Tela inicial / Resumo antes de começar) ─────────────────────────
  if (sessionState === 'idle') {
    const isDoneToday = cards.length === 0 || currentIndex >= cards.length;
    const remainingCards = Math.max(0, cards.length - currentIndex);

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-10 max-w-md w-full text-center shadow-2xl">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${isDoneToday ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-indigo-500/10 border border-indigo-500/30'}`}>
            {isDoneToday ? (
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            )}
          </div>
          
          <h2 className="text-white text-2xl font-bold mb-3">
            {isDoneToday ? 'Você está em dia! 🎉' : 'Hora de Estudar!'}
          </h2>
          
          <p className="text-slate-400 mb-2">
            {isDoneToday 
              ? 'Nenhum card para revisar agora.' 
              : `Você tem ${remainingCards} card${remainingCards > 1 ? 's' : ''} pendente${remainingCards > 1 ? 's' : ''}.`}
          </p>
          <p className="text-slate-500 text-sm mb-8">
            {isDoneToday 
              ? 'O algoritmo SRS vai te lembrar a hora certa de revisar novamente.' 
              : 'O quanto antes revisar, melhor para sua memorização!'}
          </p>
          
          <div className="flex flex-col gap-3">
            {!isDoneToday && (
              <button
                onClick={() => setSessionState('studying')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20"
              >
                {currentIndex > 0 ? 'Continuar Sessão' : 'Iniciar Sessão'}
              </button>
            )}
            <button
              onClick={() => setSessionState('adding')}
              className={`w-full font-semibold py-3 px-6 rounded-xl transition-all duration-200 ${isDoneToday ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-700/50 hover:bg-slate-700 text-white'}`}
            >
              Adicionar Novo Card
            </button>
            <button
              onClick={fetchCards}
              className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors mt-2"
            >
              Atualizar cards pendentes
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Adding New Card ───────────────────────────────────────────────────────
  if (sessionState === 'adding') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-2xl mb-6">
          <button 
            onClick={() => setSessionState('idle')}
            className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Voltar
          </button>
        </div>
        
        <form onSubmit={submitNewCard} className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
          <h2 className="text-white text-2xl font-bold mb-6">Novo Flashcard</h2>
          
          <div className="mb-5">
            <label className="block text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2" htmlFor="question">
              Pergunta
            </label>
            <textarea
              id="question"
              required
              rows={3}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
              placeholder="Digite a pergunta do seu flashcard..."
            />
          </div>
          
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-widest" htmlFor="answer">
                Resposta
              </label>
              
              <button
                type="button"
                onClick={handleGenerateAnswer}
                disabled={isGeneratingAnswer || !newQuestion.trim()}
                className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 hover:border-emerald-500/40"
              >
                {isGeneratingAnswer ? (
                  <div className="w-3.5 h-3.5 border-2 border-emerald-400/50 border-t-emerald-400 rounded-full animate-spin" />
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                )}
                {isGeneratingAnswer ? 'Gerando...' : 'IA: Gerar Resposta'}
              </button>
            </div>
            
            <textarea
              id="answer"
              required
              rows={3}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
              placeholder="Digite a resposta oculta ou use a IA para gerar..."
              disabled={isGeneratingAnswer}
            />
          </div>
          
          <button
            type="submit"
            disabled={isSavingCard || !newQuestion.trim() || !newAnswer.trim()}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed active:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20"
          >
            {isSavingCard ? (
              <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Criar Flashcard
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  // ─── Done (sessão concluída) ────────────────────────────────────────────────
  if (sessionState === 'done') {
    const accuracy = cards.length > 0
      ? Math.round((stats.correct / cards.length) * 100)
      : 0;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-10 max-w-md w-full text-center shadow-2xl animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>

          <h2 className="text-white text-2xl font-bold mb-1">Sessão Concluída!</h2>
          <p className="text-slate-400 text-sm mb-8">Ótimo trabalho. O SRS calculou seus próximos intervalos.</p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-900/50 rounded-xl p-4">
              <p className="text-3xl font-bold text-white">{cards.length}</p>
              <p className="text-slate-500 text-xs mt-1">Revisados</p>
            </div>
            <div className="bg-emerald-950/50 rounded-xl p-4">
              <p className="text-3xl font-bold text-emerald-400">{stats.correct}</p>
              <p className="text-slate-500 text-xs mt-1">Acertos</p>
            </div>
            <div className="bg-rose-950/50 rounded-xl p-4">
              <p className="text-3xl font-bold text-rose-400">{stats.wrong}</p>
              <p className="text-slate-500 text-xs mt-1">Erros</p>
            </div>
          </div>

          {/* Accuracy bar */}
          <div className="mb-8">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span>Precisão</span>
              <span className="font-semibold text-slate-300">{accuracy}%</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: `${accuracy}%` }}
              />
            </div>
          </div>

          <button
            onClick={fetchCards}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/20"
          >
            Nova Sessão
          </button>
        </div>
      </div>
    );
  }

  // ─── Studying ──────────────────────────────────────────────────────────────
  const currentCard = cards[currentIndex];
  return (
    <FlashCardComponent
      card={currentCard}
      cardIndex={currentIndex}
      totalCards={cards.length}
      onAnswer={handleAnswer}
      onClose={() => setSessionState('idle')}
      isSubmitting={isSubmitting}
    />
  );
};
