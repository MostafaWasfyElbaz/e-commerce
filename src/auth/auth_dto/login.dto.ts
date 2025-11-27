import { loginSchema } from '../auth_validation';
import { z } from 'zod';

export type LoginDto = z.infer<typeof loginSchema>;
