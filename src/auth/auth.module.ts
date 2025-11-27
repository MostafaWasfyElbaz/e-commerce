import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { Module } from '@nestjs/common';
import { UserModel } from 'src/models';
import { UserRepo } from 'src/repos';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [UserModel, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, UserRepo],
})
export class AuthModule {}
