import { Body, Controller, Patch, Post, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common';
import {
  confirmEmailSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  socialLoginSchema,
} from './auth_validation';
import type {
  SignupDto,
  ConfirmEmailDto,
  LoginDto,
  SocialLoginDto,
  forgotPasswordDTO,
  resetPasswordDTO,
} from './auth_dto';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('signup')
  @UsePipes(new ZodValidationPipe(signupSchema))
  signup(@Body() data: SignupDto) {
    return this.authService.signup(data);
  }
  @Post('login')
  @UsePipes(new ZodValidationPipe(loginSchema))
  login(@Body() data: LoginDto) {
    return this.authService.login(data);
  }
  @Post('social-login')
  @UsePipes(new ZodValidationPipe(socialLoginSchema))
  socialLogin(@Body() data: SocialLoginDto) {
    return this.authService.socialLogin(data);
  }
  @Patch('forget-password')
  @UsePipes(new ZodValidationPipe(forgotPasswordSchema))
  forgetPassword(@Body() data: forgotPasswordDTO) {
    return this.authService.forgotPassword(data);
  }
  @Patch('confirm-email')
  @UsePipes(new ZodValidationPipe(confirmEmailSchema))
  confirmEmail(@Body() data: ConfirmEmailDto) {
    return this.authService.confirmEmail(data);
  }
  @Patch('reset-password')
  @UsePipes(new ZodValidationPipe(resetPasswordSchema))
  resetPassword(@Body() data: resetPasswordDTO) {
    return this.authService.resetPassword(data);
  }
}
