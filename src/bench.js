import { prisma } from './db.js';

async function time(label, fn, repeat = 200) {
  const t0 = performance.now();
  for (let i = 0; i < repeat; i++) await fn();
  const avg = ((performance.now() - t0) / repeat).toFixed(3);
  console.log(`${label.padEnd(28)} середній час: ${avg} мс`);
}

const target = 'Фільм номер 15000';

await time('пошук за title', () => prisma.movie.findFirst({ where: { title: target } }));
const planTitle = await prisma.$queryRaw`EXPLAIN QUERY PLAN SELECT * FROM "Movie" WHERE "title" = ${target}`;
console.log('План (title):', planTitle.map(r => r.detail));

await time('фільтр released = true', () => prisma.movie.findMany({ where: { released: true } }), 20);
const planReleased = await prisma.$queryRaw`EXPLAIN QUERY PLAN SELECT * FROM "Movie" WHERE "released" = 1`;
console.log('План (released):', planReleased.map(r => r.detail));

await time('пошук contains "15"', () => prisma.movie.findMany({ where: { title: { contains: '15' } } }), 20);
const planContains = await prisma.$queryRaw`EXPLAIN QUERY PLAN SELECT * FROM "Movie" WHERE "title" LIKE '%15%'`;
console.log('План (contains):', planContains.map(r => r.detail));

await prisma.$disconnect();