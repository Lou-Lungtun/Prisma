import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';
import {
  CreateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  UpdateBookingSchema,
  type CreateBookingDto,
  type QueryBookingsDto,
  type SearchBookingsDto,
  type UpdateBookingDto,
} from './schemas/booking.schema.js';

// ตรวจ request ด้วย Zod แล้วส่งงานฐานข้อมูลต่อให้ service
@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  // ตรวจ room, date, page และ limit ก่อนค้นหารายการจอง
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema))
    query: QueryBookingsDto,
  ) {
    return this.service.findAll(query.room, query.date, query.page, query.limit);
  }

  // ตรวจ q และแปลง page/limit ก่อนค้นหา
  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchBookingsSchema))
    query: SearchBookingsDto,
  ) {
    return this.service.search(query.q, query.page, query.limit);
  }

  // แปลง id จาก URL เป็นจำนวนเต็มก่อนค้นหารายการ
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // Schema ตรวจ bookingCode และกฎเวลาก่อนบันทึก
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema))
    dto: CreateBookingDto,
  ) {
    return this.service.create(dto);
  }

  // service รวมข้อมูลเดิมกับช่องที่แก้แล้วตรวจเวลาอีกครั้ง
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema))
    dto: UpdateBookingDto,
  ) {
    return this.service.update(id, dto);
  }

  // รอให้ลบในฐานข้อมูลเสร็จก่อนตอบสถานะ 204
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.service.remove(id);
  }
}
