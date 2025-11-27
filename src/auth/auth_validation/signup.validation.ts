import { EGender, ERole } from 'src/types';
import { z } from 'zod';

export const signupSchema = z.strictObject({
  firstName: z.string().min(2).max(15),
  lastName: z.string().min(2).max(15),
  email: z.email(),
  phone: z
    .string()
    .regex(/^(01)[0-9]{9}$/)
    .optional(),
  password: z.string().min(6),
  age: z.number().min(18),
  gender: z.enum([EGender.MALE, EGender.FEMALE]).default(EGender.MALE),
  role: z.enum([ERole.USER, ERole.ADMIN]).default(ERole.USER),
});
