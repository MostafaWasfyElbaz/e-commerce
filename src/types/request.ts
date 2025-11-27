import { Request } from 'express';
import { HUser } from './user';

export interface IAuthRequest extends Request {
  user: HUser;
}
