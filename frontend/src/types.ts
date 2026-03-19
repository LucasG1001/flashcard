export interface Flashcard {
  id: number;
  question: string;
  answer: string;
  interval: number;
  repetition: number;
  ease_factor: number;
  next_review: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodayCardsResponse {
  cards: Flashcard[];
  count: number;
  timestamp: string;
}

export interface ReviewResponse {
  card: Flashcard;
  result: 'correct' | 'wrong';
  next_review_in_days: number;
}
