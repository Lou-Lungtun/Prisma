import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Booking } from '../generated/prisma/client.js';
import { parseWithZod } from '../common/pipes/zod-validation.pipe.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingSchema } from './schemas/booking.schema.js';
import type { CreateBookingDto, UpdateBookingDto } from './schemas/booking.schema.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    const where = {
      ...(room ? { room } : {}),
      ...(date ? { date } : {}),
    };
    const [total, data] = await Promise.all([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(q: string, page: number, limit: number) {
    const where = {
      OR: [
        { bookedBy: { contains: q } },
        { bookingCode: { contains: q } },
      ],
    };
    const [total, data] = await Promise.all([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return booking;
  }

  async create(input: CreateBookingDto): Promise<Booking> {
    try {
      return await this.prisma.booking.create({ data: input });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, changes: UpdateBookingDto): Promise<Booking> {
    const current = await this.findOne(id);
    const validated = parseWithZod(CreateBookingSchema, {
      room: current.room,
      bookingCode: current.bookingCode,
      bookedBy: current.bookedBy,
      date: current.date,
      startHour: current.startHour,
      hours: current.hours,
      ...changes,
    });

    try {
      return await this.prisma.booking.update({
        where: { id },
        data: validated,
      });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toHttpError(error: unknown, id?: number): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException({
          statusCode: 409,
          message: 'มี bookingCode นี้อยู่แล้ว',
          errors: [{
            field: 'bookingCode',
            message: 'bookingCode ต้องไม่ซ้ำกับรายการอื่น',
          }],
        });
      }
      if (error.code === 'P2025') {
        return new NotFoundException(`ไม่พบการจอง${id === undefined ? '' : `รหัส ${id}`}`);
      }
      if (error.code === 'P2000') {
        return new BadRequestException({
          statusCode: 400,
          message: 'ข้อมูลที่ส่งมายาวเกินขนาดคอลัมน์',
          errors: [{ field: 'body', message: 'ตรวจสอบความยาวของข้อมูล' }],
        });
      }
    }
    return error instanceof Error ? error : new Error('เกิดข้อผิดพลาดกับฐานข้อมูล');
  }
}
