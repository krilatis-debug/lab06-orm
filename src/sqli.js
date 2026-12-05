import { prisma } from './db.js';

const hostile = "x' OR '1'='1";

// Безпечно: ORM передає значення окремо від тексту запиту
const safe = await prisma.movie.findMany({ where: { title: hostile } });
console.log('ORM, ворожий ввід:', safe.length);

// Безпечно: тегований шаблон теж параметризує значення
const safe2 = await prisma.$queryRaw`SELECT id FROM "Movie" WHERE title = ${hostile}`;
console.log('$queryRaw з шаблоном:', safe2.length);

// НЕБЕЗПЕЧНО: злиття рядків
const unsafe = await prisma.$queryRawUnsafe(`SELECT id FROM "Movie" WHERE title = '${hostile}'`);
console.log('$queryRawUnsafe зі злиттям:', unsafe.length);

await prisma.$disconnect();