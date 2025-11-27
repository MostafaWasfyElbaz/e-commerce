import { DBRepo } from './db.repo';
import { IUser } from '../types';
import { User } from 'src/models';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepo extends DBRepo<IUser> {
  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {
    super(userModel);
  }
}
