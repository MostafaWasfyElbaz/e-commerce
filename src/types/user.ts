import { HydratedDocument } from 'mongoose';

export interface IUser {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  password: string;
  phone?: string;
  age: number;
  gender: EGender;
  role: ERole;
  emailOtp?: IOtp;
  passwordOtp?: IOtp;
  isConfirmed: boolean;
  credentialsChangedAt?: Date;
  loginType: ELoginType;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum EGender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum ERole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum ELoginType {
  GOOGLE = 'google',
  SYSTEM = 'system',
}

export interface IOtp {
  expiresAt: Date;
  otp: string;
}

export type HUser = HydratedDocument<IUser>;
