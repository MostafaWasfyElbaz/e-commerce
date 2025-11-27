import { z } from 'zod';

export const confirmEmailSchema = z.strictObject({
  email: z.email(),
  otp: z.string().length(6),
});
