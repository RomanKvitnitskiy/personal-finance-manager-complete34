import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(userData: Partial<User>): Promise<User> {
    const user = new this.userModel(userData);
    return user.save();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    return this.userModel.findOne({ verificationToken: token }).exec();
  }

  async verifyUser(userId: string): Promise<User> {
    return this.userModel.findByIdAndUpdate(
      userId,
      { isVerified: true, verificationToken: null },
      { new: true },
    ).exec();
  }

  async updateVerificationToken(userId: string, token: string): Promise<User> {
    return this.userModel.findByIdAndUpdate(
      userId,
      { verificationToken: token },
      { new: true },
    ).exec();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).select('-password').exec();
  }

  async updateProfile(userId: string, updateData: UpdateProfileDto): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true },
    ).select('-password').exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updatePreferences(userId: string, preferences: any): Promise<User> {
    return this.userModel.findByIdAndUpdate(
      userId,
      { $set: { preferences } },
      { new: true },
    ).select('-password').exec();
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.userModel.findByIdAndDelete(userId).exec();
  }
}
