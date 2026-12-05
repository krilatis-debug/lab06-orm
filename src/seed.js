import { prisma } from './db.js';

const DIRECTORS = 50;
const MOVIES = 20_000;

await prisma.movie.deleteMany();
await prisma.director.deleteMany();

await prisma.director.createMany({
  data: Array.from({ length: DIRECTORS }, (_, i) => ({
    name: `Режисер ${i + 1}`,
    email: `director${i + 1}@example.com`,
  })),
});

const directors = await prisma.director.findMany({ select: { id: true } });

const BATCH = 1000;
for (let start = 0; start < MOVIES; start += BATCH) {
  await prisma.movie.createMany({
    data: Array.from({ length: BATCH }, (_, j) => {
      const n = start + j + 1;
      return {
        title: `Фільм номер ${n}`,
        description: 'Опис фільму. '.repeat(10),
        released: n % 3 !== 0,
        directorId: directors[n % directors.length].id,
      };
    }),
  });
}

console.log('Режисерів:', await prisma.director.count(), '| Фільмів:', await prisma.movie.count());
await prisma.$disconnect();