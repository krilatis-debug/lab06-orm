import { prisma } from './db.js';

const res = await prisma.movie.updateMany({
  where: { released: true },
  data: { status: 'published' },
});

console.log('Оновлено статус на published для фільмів:', res.count);
await prisma.$disconnect();