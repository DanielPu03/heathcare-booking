import { z } from 'zod';

export const bookingSchema = z.object({
  doctorId: z.string().min(1, 'Vui lòng chọn bác sĩ'),
  date: z.string().min(1, 'Vui lòng chọn ngày khám'),
  timeType: z.string().min(1, 'Vui lòng chọn khung giờ'),
  reason: z.string().min(5, 'Lý do khám phải có ít nhất 5 ký tự'),
  patientProfileId: z.string().optional(),
});
