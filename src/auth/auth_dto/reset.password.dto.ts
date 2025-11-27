import { resetPasswordSchema } from '../auth_validation';
import { z } from 'zod';

export type resetPasswordDTO = z.infer<typeof resetPasswordSchema>;
