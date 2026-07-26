const { faker } = require("@faker-js/faker");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const STATUSES = ["TO_READ", "READING", "FINISHED"];
const GENRES = [
  "Fantasy",
  "Sci-Fi",
  "Mystery",
  "Romance",
  "Horror",
  "Biography",
  "History",
  "Self-Help",
  "Thriller",
  "Poetry",
];

async function main() {
  console.log("Clearing existing data...");
  await prisma.book.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Seeding users...");
  const password = await bcrypt.hash("password123", 10);

  const users = [];
  for (let i = 0; i < 5; i++) {
    const user = await prisma.user.create({
      data: {
        email: faker.internet.email().toLowerCase(),
        password,
        name: faker.person.fullName(),
      },
    });
    users.push(user);
  }

  console.log("Seeding books...");
  for (const user of users) {
    const bookCount = faker.number.int({ min: 5, max: 12 });
    for (let i = 0; i < bookCount; i++) {
      await prisma.book.create({
        data: {
          title: faker.lorem.words({ min: 2, max: 5 }),
          author: faker.person.fullName(),
          genre: faker.helpers.arrayElement(GENRES),
          status: faker.helpers.arrayElement(STATUSES),
          userId: user.id,
        },
      });
    }
  }

  console.log(`Done. Seeded ${users.length} users (password: "password123") and their books.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
