import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import type {
  forgotPasswordDTO,
  LoginDto,
  resetPasswordDTO,
  SignupDto,
  SocialLoginDto,
} from './auth_dto';
import { UserRepo } from 'src/repos';
import { ELoginType, HUser } from 'src/types';
import { ConfirmEmailDto } from './auth_dto/confirm.email.dto';
import { compareHash, generateOTP } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private readonly client = new OAuth2Client();

  constructor(
    private readonly userRepo: UserRepo,
    private readonly jwtService: JwtService,
  ) {}
  async signup(data: SignupDto): Promise<{ newUser: HUser }> {
    const user = await this.userRepo.findOne({ filter: { email: data.email } });
    if (user) {
      throw new BadRequestException('User already exists');
    }
    const newUser = await this.userRepo.create({
      data: {
        ...data,
      },
    });
    if (!newUser || !newUser[0]) {
      throw new InternalServerErrorException();
    }
    return { newUser: newUser[0] as HUser };
  }

  async confirmEmail(data: ConfirmEmailDto) {
    const { otp, email } = data;
    const user = await this.userRepo.findOne({ filter: { email } });
    if (!user) {
      throw new BadRequestException('User does not exist');
    }
    if (user.isConfirmed) {
      throw new BadRequestException('Email is already confirmed');
    }
    if (!user.emailOtp || !user.emailOtp.otp) {
      throw new BadRequestException('try to resend otp');
    }
    if (user.emailOtp.expiresAt < new Date()) {
      throw new BadRequestException('OTP has expired, try to resend otp');
    }
    const isMatch = await compareHash(otp, user.emailOtp.otp);
    if (!isMatch) {
      throw new BadRequestException('Invalid OTP');
    }
    await this.userRepo.updateOne({
      filter: { email },
      data: { isConfirmed: true, emailOtp: undefined },
    });
    return { message: 'Email confirmed successfully' };
  }

  async login(data: LoginDto) {
    const { email, password } = data;
    const user = await this.userRepo.findOne({ filter: { email } });
    if (!user) {
      throw new BadRequestException('User does not exist');
    }
    const isMatch = await compareHash(password, user.password);
    if (!isMatch) {
      throw new BadRequestException('Invalid password');
    }
    if (!user.isConfirmed) {
      throw new BadRequestException('Email is not confirmed');
    }

    if (user.loginType !== ELoginType.SYSTEM) {
      throw new BadRequestException('Invalid login type');
    }
    const accessToken =
      `Bearer ` +
      this.jwtService.sign(
        { _id: user._id },
        { secret: process.env.SECRET_ACCESS_TOKEN, expiresIn: '180s' },
      );

    const refreshToken =
      `Bearer ` +
      this.jwtService.sign(
        { _id: user._id },
        { secret: process.env.SECRET_REFRESH_TOKEN, expiresIn: '7d' },
      );
    return { message: 'Login successful', accessToken, refreshToken };
  }

  async socialLogin(data: SocialLoginDto) {
    const { idToken } = data;

    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: process.env.CLIENT_ID,
    });

    const tokenPayload = ticket.getPayload();
    if (!tokenPayload?.email || !tokenPayload?.name) {
      throw new BadRequestException('Invalid ticket');
    }
    const { email, name } = tokenPayload;
    let user = await this.userRepo.findOne({ filter: { email } });
    if (!user) {
      const createdUser = await this.userRepo.create({
        data: {
          email,
          userName: name,
          loginType: ELoginType.GOOGLE,
          isConfirmed: true,
        },
      });
      user = createdUser[0] as HUser;
    }

    if (user.isConfirmed == false) {
      return { status: 400, message: 'Email is not confirmed' };
    }
    const payload = { _id: user._id, email: user.email };

    const accessToken =
      `Bearer ` +
      this.jwtService.sign(
        { _id: user._id },
        { secret: process.env.SECRET_ACCESS_TOKEN, expiresIn: '180s' },
      );

    const refreshToken =
      `Bearer ` +
      this.jwtService.sign(
        { _id: user._id },
        { secret: process.env.SECRET_REFRESH_TOKEN, expiresIn: '7d' },
      );
    return { message: 'Login successful', accessToken, refreshToken };
  }

  async forgotPassword(data: forgotPasswordDTO) {
    try {
      const { email } = data;
      const user = await this.userRepo.findOne({ filter: { email } });
      if (!user) {
        throw new BadRequestException('User does not exist');
      }
      if (!user.isConfirmed) {
        throw new BadRequestException('Email is not confirmed');
      }
      const forgetPasswordlOtp = generateOTP();
      user.passwordOtp = {
        otp: forgetPasswordlOtp,
        expiresAt: new Date(Date.now() + Number(process.env.OTP_EXPIRATION)),
      };
      await user.save();
      return { message: 'Reset Password Otp Sent Successfully' };
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(data: resetPasswordDTO) {
    try {
      const { email, otp, password } = data;
      const user = await this.userRepo.findOne({ filter: { email } });
      if (!user) {
        throw new BadRequestException('User does not exist');
      }
      if (!user.passwordOtp) {
        throw new BadRequestException('try to resend otp');
      }
      if (user.passwordOtp && user.passwordOtp.expiresAt <= new Date()) {
        throw new BadRequestException('Invalid OTP');
      }
      const isMatch = await compareHash(otp, user.passwordOtp.otp);
      if (!isMatch) {
        throw new BadRequestException('Invalid OTP');
      }
      user.password = password;
      user.credentialsChangedAt = new Date();
      user.passwordOtp = undefined;
      await user.save();
      return { message: 'Password Reset Successfully' };
    } catch (error) {
      throw error;
    }
  }
}
