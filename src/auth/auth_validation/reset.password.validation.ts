import { z } from 'zod';

export const resetPasswordSchema = z.object({
  email: z.email(),
  otp: z.string().length(6),
  password: z.string().min(6),
});
