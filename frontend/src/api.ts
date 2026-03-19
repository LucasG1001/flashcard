import axios from 'axios';
import type { Flashcard, TodayCardsResponse, ReviewResponse } from './types';

// In development, Vite proxies /api → http://localhost:3001
// In production (Docker), nginx proxies /api → backend service
const BASE_URL = '/api';

const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

/**
 * Fetches all cards due for review today (next_review <= now)
 */
export async function getTodaysCards(): Promise<Flashcard[]> {
  const { data } = await http.get<TodayCardsResponse>('/cards/today');
  return data.cards;
}

/**
 * Submits a review result for a card.
 * @param id - Card ID
 * @param correct - true = acertou, false = errou
 */
export async function reviewCard(id: number, correct: boolean): Promise<ReviewResponse> {
  const { data } = await http.post<ReviewResponse>(`/cards/${id}/review`, { correct });
  return data;
}

/**
 * Adds a new card.
 * @param question - Card question
 * @param answer - Card answer
 */
export async function addCard(question: string, answer: string): Promise<Flashcard> {
  const { data } = await http.post<{ card: Flashcard }>('/cards', { question, answer });
  return data.card;
}

/**
 * Generates an answer using Gemini AI.
 * @param question - Card question
 */
export async function generateAnswer(question: string): Promise<string> {
  const { data } = await http.post<{ answer: string }>('/cards/generate-answer', { question });
  return data.answer;
}
