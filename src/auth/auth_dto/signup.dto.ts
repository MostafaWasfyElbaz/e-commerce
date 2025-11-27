import { signupSchema } from '../auth_validation';
import { z } from 'zod';

export type SignupDto = z.infer<typeof signupSchema>;
