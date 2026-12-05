import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: [{ emit: 'event', level: 'query' }],
});

let queries = 0;
prisma.$on('query', () => {
  queries++;
});

async function measure(label, fn) {
  queries = 0;
  const t0 = performance.now();
  const result = await fn();
  const ms = (performance.now() - t0).toFixed(1);
  console.log(`${label.padEnd(18)} запитів: ${String(queries).padStart(3)}  час: ${ms} мс`);
  return result;
}

// Погано: N+1
await measure('N+1 (цикл)', async () => {
  const directors = await prisma.director.findMany();
  for (const d of directors) {
    d.movies = await prisma.movie.findMany({ where: { directorId: d.id, released: true } });
  }
  return directors;
});

// Добре: include
await measure('include', () =>
  prisma.director.findMany({
    include: { movies: { where: { released: true } } },
  }),
);

// Ще краще для підсумків: агрегація на стороні бази
await measure('_count', () =>
  prisma.director.findMany({
    select: { name: true, _count: { select: { movies: true } } },
  }),
);

await prisma.$disconnect();