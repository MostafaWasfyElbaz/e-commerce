import { forgotPasswordSchema } from '../auth_validation';
import { z } from 'zod';

export type forgotPasswordDTO = z.infer<typeof forgotPasswordSchema>;
