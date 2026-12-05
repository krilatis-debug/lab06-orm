import { prisma } from './db.js';

// Create: режисер із двома фільмами одним викликом (вкладене створення)
const director = await prisma.director.create({
  data: {
    name: 'Тетяна Лисенко',
    email: 'tetiana@example.com',
    movies: {
      create: [
        { title: 'Вступ до ORM', description: 'Документальний фільм про бази даних', released: true },
        { title: 'Чернетка про індекси', description: 'Робочий матеріал' },
      ],
    },
  },
  include: { movies: true },
});
console.log('Створено:', director.name, director.movies.length, 'філ.');

// Read: фільтрування, впорядкування, вибір полів, пагінація
const page = await prisma.movie.findMany({
  where: { released: true, title: { contains: 'ORM' } },
  orderBy: { createdAt: 'desc' },
  select: { id: true, title: true, director: { select: { name: true } } },
  take: 5,
  skip: 0,
});
console.log('Знайдено:', page);

// Update
const updated = await prisma.movie.update({
  where: { id: director.movies[1].id },
  data: { title: 'Індекси: вступ', released: true },
});
console.log('Оновлено:', updated.title, updated.released);

// Delete: фільм, потім режисера (каскадне видалення другого фільму)
await prisma.movie.delete({ where: { id: director.movies[0].id } });
const del = await prisma.director.delete({ where: { id: director.id } });
console.log(
  'Видалено режисера',
  del.id,
  '; залишилось його фільмів:',
  await prisma.movie.count({ where: { directorId: director.id } }),
);

// Контрольна точка 2: обробка помилок P2002 (унікальність) та P2025 (запис не знайдено)
try {
  await prisma.director.create({
    data: { name: 'Дублікат', email: 'director1@example.com' },
  });
} catch (error) {
  if (error.code === 'P2002') {
    console.log('Помилка P2002: режисер із такою електронною поштою вже існує.');
  } else {
    throw error;
  }
}

try {
  await prisma.movie.update({
    where: { id: 999999 },
    data: { title: 'Неіснуючий фільм' },
  });
} catch (error) {
  if (error.code === 'P2025') {
    console.log('Помилка P2025: фільм із вказаним ID не знайдено.');
  } else {
    throw error;
  }
}

await prisma.$disconnect(); 