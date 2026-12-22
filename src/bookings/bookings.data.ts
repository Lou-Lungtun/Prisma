// ตั้งค่ารูปแบบข้อมูลการจองหนึ่งรายการให้ตรงกับช่องในโจทย์
export type Booking = {
  bookingCode: string;
  id: number; // หมายเลขการจอง
  room: 'R301' | 'R302' | 'R401' | 'R402'; // ห้องที่อนุญาตให้จอง
  bookedBy: string; // ชื่อผู้จอง
  date: string; // วันที่ในรูปแบบ YYYY-MM-DD
  startHour: number; // เวลาเริ่มเป็นชั่วโมง ตั้งแต่ 8 ถึง 18
  hours: number; // จำนวนชั่วโมงที่จอง ตั้งแต่ 1 ถึง 4
};

// ข้อมูลตัวอย่าง 10 รายการเก็บในลิสต์แยกไฟล์
export const bookings: Booking[] = [
  { id: 1, bookingCode: 'BKG-0001', room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-12-08', startHour: 9, hours: 2 },
  { id: 2, bookingCode: 'BKG-0002', room: 'R302', bookedBy: 'สุดา รักเรียน', date: '2026-12-08', startHour: 13, hours: 1 },
  { id: 3, bookingCode: 'BKG-0003', room: 'R401', bookedBy: 'วิทยา ตั้งใจ', date: '2026-12-09', startHour: 10, hours: 3 },
  { id: 4, bookingCode: 'BKG-0004', room: 'R402', bookedBy: 'มานี มีสุข', date: '2026-12-09', startHour: 14, hours: 2 },
  { id: 5, bookingCode: 'BKG-0005', room: 'R301', bookedBy: 'ปรีชา ขยัน', date: '2026-12-10', startHour: 8, hours: 4 },
  { id: 6, bookingCode: 'BKG-0006', room: 'R302', bookedBy: 'อรทัย เรียนดี', date: '2026-12-10', startHour: 15, hours: 1 },
  { id: 7, bookingCode: 'BKG-0007', room: 'R401', bookedBy: 'สมชาย ใจดี', date: '2026-12-11', startHour: 11, hours: 2 },
  { id: 8, bookingCode: 'BKG-0008', room: 'R402', bookedBy: 'นภา แสงทอง', date: '2026-12-11', startHour: 16, hours: 2 },
  { id: 9, bookingCode: 'BKG-0009', room: 'R301', bookedBy: 'กิตติพงษ์ มั่นคง', date: '2026-12-12', startHour: 10, hours: 1 },
  { id: 10, bookingCode: 'BKG-0010', room: 'R302', bookedBy: 'สุดา รักเรียน', date: '2026-12-12', startHour: 12, hours: 3 },
];
