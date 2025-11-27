import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generateOTP, createHash, emailEmitter, template } from 'src/common';
import {
  EGender,
  ELoginType,
  ERole,
  Events,
  HUser,
  type IOtp,
  IUser,
} from 'src/types';

@Schema({ timestamps: true })
export class User implements IUser {
  @Prop({
    type: String,
    minLength: [2, 'First name must be at least 2 characters long'],
    maxLength: [15, 'First name must be at most 15 characters long'],
    required: [true, 'First name is required'],
  })
  firstName: string;

  @Prop({
    type: String,
    minLength: [2, 'Last name must be at least 2 characters long'],
    maxLength: [15, 'Last name must be at most 15 characters long'],
    required: [true, 'Last name is required'],
  })
  lastName: string;

  @Prop({
    type: String,
    required: [true, 'User name is required'],
    default: function () {
      return `${this.firstName} ${this.lastName}`;
    },
  })
  userName: string;

  @Prop({
    type: String,
    unique: [true, 'Email already exists'],
    required: [true, 'Email is required'],
  })
  email: string;

  @Prop({
    type: String,
    required: [true, 'Password is required'],
    minLength: [6, 'Password must be at least 6 characters long'],
  })
  password: string;

  @Prop({ type: Number, required: [true, 'Age is required'] })
  age: number;

  @Prop({
    type: String,
    enum: EGender,
    required: [true, 'Gender is required'],
    default: EGender.MALE,
  })
  gender: EGender;

  @Prop({
    type: String,
    enum: ERole,
    required: [true, 'Role is required'],
    default: ERole.USER,
  })
  role: ERole;

  @Prop({ type: Object })
  emailOtp?: IOtp;

  @Prop({ type: Object })
  passwordOtp?: IOtp;

  @Prop({ type: Boolean, default: false })
  isConfirmed: boolean;

  @Prop({ type: Date })
  credentialsChangedAt?: Date;

  @Prop({
    type: String,
    enum: ELoginType,
    required: [true, 'Login type is required'],
    default: ELoginType.SYSTEM,
  })
  loginType: ELoginType;
}

const UserSchema = SchemaFactory.createForClass(User);

export const UserModel = MongooseModule.forFeature([
  {
    name: User.name,
    schema: UserSchema,
  },
]);

UserSchema.pre(
  'save',
  async function (this: HUser & { wasNew: boolean }, next) {
    this.wasNew = this.isNew;
    if (this.isModified('password')) {
      this.password = await createHash(this.password);
    }
    if (this.isDirectModified('passwordOtp.otp') && this.passwordOtp) {
      const subject: string = 'Reset Password';
      const html: string = template(
        this.passwordOtp.otp,
        `${this.firstName} ${this.lastName}`,
        subject,
      );
      emailEmitter.publish(Events.resetPassword, {
        to: this.email,
        subject,
        html,
      });
      this.passwordOtp.otp = await createHash(this.passwordOtp.otp);
    }
    next();
  },
);

UserSchema.post('save', async function (doc, next) {
  console.log('test');
  const that = this as HUser & { wasNew: boolean };
  if (that.wasNew) {
    const otp = generateOTP();
    emailEmitter.publish(Events.confirmEmail, {
      to: that.email,
      subject: 'Confirm Email',
      html: template(
        otp,
        `${that.firstName} ${that.lastName}`,
        'Confirm Email',
      ),
    });

    that.emailOtp = {
      otp: await createHash(otp),
      expiresAt: new Date(Date.now() + Number(process.env.OTP_EXPIRATION)),
    };
    await that.save();
  }
  next();
});
