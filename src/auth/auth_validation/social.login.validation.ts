import { z } from "zod";

export const socialLoginSchema = z.object({
    idToken: z.string().min(1, 'Id token is required'),
})

