import { z } from 'zod';

export const profileSchema = z.object({
  firstName: z.string().min(1, 'Họ không được để trống'),
  lastName: z.string().min(1, 'Tên không được để trống'),
  phoneNumber: z.string().regex(/^[0-9]{10,11}$/, 'Số điện thoại không hợp lệ'),
  address: z.string().optional(),
  gender: z.enum(['M', 'F', 'O'], {
    errorMap: () => ({ message: 'Vui lòng chọn giới tính' }),
  }),
  email: z.string().email('Email không hợp lệ').optional(),
});
