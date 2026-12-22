import { z } from 'zod';

// จำกัดห้องให้ตรงกับรายการที่อนุญาตในใบงาน
export const BookingRoomSchema = z.enum(['R301', 'R302', 'R401', 'R402']);

// เช็กทั้งรูปแบบ YYYY-MM-DD และวันที่จริงในปฏิทิน
function isRealCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  // สร้างวันที่ UTC แล้วเทียบกลับ เพื่อจับวันที่ที่ JS ปรับข้ามเดือนไปเอง เช่น 31 ก.พ.
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

// Schema วันที่นี้ใช้ร่วมกันกับ body และ query string:
// regex ตรวจรูปแบบก่อน แล้ว refine ตรวจว่าวันนั้นมีจริงตามปฏิทิน
export const BookingDateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine(isRealCalendarDate, 'date ต้องเป็นวันที่ที่มีอยู่จริง');

// ฟิลด์พื้นฐานใช้ร่วมกันระหว่าง POST และ PATCH; strict ปฏิเสธ key ที่ไม่มีใน schema
const BookingFieldsSchema = z.object({
  room: z.string().trim().min(1, 'ต้องระบุห้อง').max(20),
  bookingCode: z.string().trim().min(1, 'ต้องระบุ bookingCode').max(20),
  bookedBy: z.string().trim().min(1, 'ต้องระบุชื่อผู้จอง').max(100),
  date: BookingDateSchema,
  startHour: z.number().int().min(8).max(20),
  hours: z.number().int().min(1).max(4),
}).strict();

// POST ตรวจทุกช่อง และเช็กว่าเวลาเริ่มบวกจำนวนชั่วโมงไม่เกิน 20:00
export const CreateBookingSchema = BookingFieldsSchema.refine(
  (booking) => booking.startHour + booking.hours <= 20,
  {
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20:00',
    path: ['hours'],
  },
);
export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;

// PATCH รับบางช่องได้และห้าม body ว่าง; ถ้าส่งเวลาเริ่มกับชั่วโมงพร้อมกันจะเช็กทันที
// service ตรวจเวลาอีกครั้งหลังรวมค่าที่แก้กับข้อมูลเดิม
export const UpdateBookingSchema = BookingFieldsSchema.partial()
  .refine((booking) => Object.keys(booking).length > 0, {
    message: 'ต้องส่งข้อมูลที่ต้องการแก้อย่างน้อย 1 ช่อง',
  })
  .refine(
    (booking) => booking.startHour === undefined
      || booking.hours === undefined
      || booking.startHour + booking.hours <= 20,
    {
      message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20:00',
      path: ['hours'],
    },
  );
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;

// GET รับ room/date เป็นตัวกรอง และแปลง page/limit จาก query string
export const QueryBookingsSchema = z.object({
  room: z.string().trim().min(1).max(20).optional(),
  date: BookingDateSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;

export const SearchBookingsSchema = z.object({
  q: z.string().trim().min(1, 'ต้องระบุคำค้น q'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
