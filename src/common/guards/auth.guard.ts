import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepo } from 'src/repos';
import { HUser, TokenType } from 'src/types';
import { IAuthRequest } from 'src/types/request';

export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepo: UserRepo,
    private type: TokenType,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req: IAuthRequest = context.switchToHttp().getRequest();
    const { authorization } = req.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new BadRequestException('Invalid token');
    }
    const token = authorization.split(' ')[1];
    if (!token) {
      throw new BadRequestException('Invalid token');
    }
    const secret =
      this.type == TokenType.ACCESS
        ? process.env.SECRET_ACCESS_TOKEN
        : process.env.SECRET_REFRESH_TOKEN;
    const payload = this.jwtService.verify(token, { secret });
    const user = await this.userRepo.findOne({ filter: { _id: payload._id } });
    if (!user) {
      throw new BadRequestException('User does not exist');
    }
    req.user = user as HUser;
    return true;
  }
}
