import z from "zod"
import { socialLoginSchema } from "../auth_validation/"

export type SocialLoginDto = z.infer<typeof socialLoginSchema>
