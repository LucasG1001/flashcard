import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { applyReview } from './lib/sm2';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ─────────────────────────────────────────────────────────────

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['http://localhost:3000', 'http://frontend:80']
    : '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── GET /cards/today ─────────────────────────────────────────────────────────
// Retorna todos os cards onde next_review <= agora

app.get('/cards/today', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    const cards = await prisma.flashcard.findMany({
      where: {
        next_review: {
          lte: now,
        },
      },
      orderBy: {
        next_review: 'asc',
      },
    });

    res.json({
      cards,
      count: cards.length,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// ─── GET /cards ───────────────────────────────────────────────────────────────
// Retorna todos os cards (para visualização geral)

app.get('/cards', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const cards = await prisma.flashcard.findMany({
      orderBy: { createdAt: 'asc' },
    });
    res.json({ cards, count: cards.length });
  } catch (error) {
    next(error);
  }
});

// ─── POST /cards ──────────────────────────────────────────────────────────────
// Cria um novo card

app.post('/cards', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question, answer } = req.body as { question: string; answer: string };

    if (!question || !answer) {
      res.status(400).json({ error: 'Campos "question" e "answer" são obrigatórios.' });
      return;
    }

    const newCard = await prisma.flashcard.create({
      data: {
        question,
        answer,
        interval: 0,
        repetition: 0,
        ease_factor: 2.5,
        // The Prisma schema sets next_review to now() by default
      },
    });

    res.status(201).json({ card: newCard });
  } catch (error) {
    next(error);
  }
});


// ─── POST /cards/generate-answer ──────────────────────────────────────────────
// Gera uma resposta sugerida para o card usando IA do Google Gemini

app.post('/cards/generate-answer', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question } = req.body as { question: string };

    if (!question) {
      res.status(400).json({ error: 'Campo "question" é obrigatório.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: 'Chave de API do Gemini não configurada no servidor.' });
      return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

    const prompt = `Você é um assistente especializado em ajudar a criar flashcards no estilo Spaced Repetition (SM-2). 
Dado o conceito/pergunta abaixo, gere uma resposta clara, direta e objetiva, ideal para ser a "parte de tras" de um flashcard. Seja breve e preciso.

Pergunta: "${question}"

Resposta:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({ answer: text.trim() });
  } catch (error) {
    console.error('Erro na geração com Gemini:', error);
    next(error);
  }
});


// ─── POST /cards/:id/review ───────────────────────────────────────────────────
// Aplica o algoritmo SM-2 e atualiza o card

app.post('/cards/:id/review', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { correct } = req.body as { correct: boolean };

    if (isNaN(id)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }

    if (typeof correct !== 'boolean') {
      res.status(400).json({ error: 'Campo "correct" é obrigatório e deve ser boolean.' });
      return;
    }

    const card = await prisma.flashcard.findUnique({ where: { id } });

    if (!card) {
      res.status(404).json({ error: `Card com ID ${id} não encontrado.` });
      return;
    }

    const updated = applyReview(
      {
        interval: card.interval,
        repetition: card.repetition,
        ease_factor: card.ease_factor,
      },
      correct
    );

    const savedCard = await prisma.flashcard.update({
      where: { id },
      data: {
        interval: updated.interval,
        repetition: updated.repetition,
        ease_factor: updated.ease_factor,
        next_review: updated.next_review,
      },
    });

    res.json({
      card: savedCard,
      result: correct ? 'correct' : 'wrong',
      next_review_in_days: updated.interval,
    });
  } catch (error) {
    next(error);
  }
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('❌ Erro:', err.message);
  res.status(500).json({ error: 'Erro interno do servidor.', details: err.message });
});

// ─── Bootstrap ───────────────────────────────────────────────────────────────

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('✅ Banco de dados conectado.');

    app.listen(PORT, () => {
      console.log(`🚀 Backend rodando em http://localhost:${PORT}`);
      console.log(`📋 Endpoints disponíveis:`);
      console.log(`   GET  /health`);
      console.log(`   GET  /cards/today`);
      console.log(`   GET  /cards`);
      console.log(`   POST /cards/:id/review`);
    });
  } catch (error) {
    console.error('❌ Falha ao iniciar:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

bootstrap();
