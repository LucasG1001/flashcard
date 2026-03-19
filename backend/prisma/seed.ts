import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleCards = [
  {
    question: 'Qual é a capital do Brasil?',
    answer: 'Brasília',
  },
  {
    question: 'Qual linguagem de programação tem o slogan "Write once, run anywhere"?',
    answer: 'Java',
  },
  {
    question: 'O que significa a sigla HTTP?',
    answer: 'HyperText Transfer Protocol',
  },
  {
    question: 'Qual número é representado por "π" (pi) aproximadamente?',
    answer: '3.14159...',
  },
  {
    question: 'Em JavaScript, qual a diferença entre "==" e "==="?',
    answer: '"==" compara valor com coerção de tipo. "===" compara valor E tipo (strict equality).',
  },
  {
    question: 'O que é SQL?',
    answer: 'Structured Query Language — linguagem para gerenciar e consultar banco de dados relacionais.',
  },
  {
    question: 'O que é uma REST API?',
    answer: 'Uma API que segue os princípios REST (Representational State Transfer), usando HTTP e recursos identificados por URLs.',
  },
  {
    question: 'O que é o algoritmo SM-2?',
    answer: 'Um algoritmo de repetição espaçada que ajusta os intervalos de revisão com base no desempenho do usuário.',
  },
  {
    question: 'Qual é o comando Git para criar uma nova branch e já fazer checkout nela?',
    answer: 'git checkout -b nome-da-branch (ou git switch -c nome-da-branch)',
  },
  {
    question: 'O que é um índice em banco de dados?',
    answer: 'Uma estrutura que melhora a velocidade de consultas em uma tabela, como um índice num livro.',
  },
];

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpa os cards existentes para evitar duplicatas em re-seeds
  await prisma.flashcard.deleteMany({});
  console.log('🗑️  Cards existentes removidos.');

  const created = await prisma.flashcard.createMany({
    data: sampleCards,
  });

  console.log(`✅ ${created.count} flashcards criados com sucesso!`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
