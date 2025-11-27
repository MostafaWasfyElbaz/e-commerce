import z from 'zod';
import { confirmEmailSchema } from '../auth_validation';

export type ConfirmEmailDto = z.infer<typeof confirmEmailSchema>;
