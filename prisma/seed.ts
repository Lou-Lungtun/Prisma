import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { books } from '../src/books/books.data.js';
import { bookings } from '../src/bookings/bookings.data.js';


const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

try {
    await prisma.$transaction(
        books.map((book) =>
            prisma.book.upsert({
                where: { id: book.id },
                create: book,
                update: {},
            }),
        ),
    );

    await prisma.$transaction(
        bookings.map((booking) =>
            prisma.booking.upsert({
                where: { id: booking.id },
                create: booking,
                update: {},
            }),
        ),
    );

    console.log('ข้อมูลตั้งต้นพร้อมแล้ว', books.length, 'รายการ');
} finally {
    await prisma.$disconnect();
}
