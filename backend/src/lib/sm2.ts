/**
 * SM-2 Algorithm Implementation
 *
 * Based on the SuperMemo SM-2 algorithm by Piotr Woźniak.
 * Reference: https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method
 */

export interface CardState {
  interval: number;
  repetition: number;
  ease_factor: number;
}

export interface SM2Result extends CardState {
  next_review: Date;
}

/**
 * Calculates the next review date and updated card state.
 * @param card - Current state of the card
 * @param correct - true = acertou, false = errou
 * @returns Updated card state with new next_review date
 */
export function applyReview(card: CardState, correct: boolean): SM2Result {
  let { interval, repetition, ease_factor } = card;

  if (!correct) {
    // Errou: reseta completamente
    interval = 0;
    repetition = 0;
    // next_review = hoje à meia-noite (começo do dia)
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    return { interval, repetition, ease_factor, next_review: midnight };
  }

  // Acertou: aplica SM-2
  repetition += 1;

  if (repetition === 1) {
    interval = 1;
  } else if (repetition === 2) {
    interval = 6;
  } else {
    interval = Math.ceil(interval * ease_factor);
  }

  // next_review = agora + interval dias
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);
  // Define para meia-noite do dia alvo
  nextReview.setHours(0, 0, 0, 0);

  return { interval, repetition, ease_factor, next_review: nextReview };
}
