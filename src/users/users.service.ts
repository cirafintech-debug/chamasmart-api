import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByIdSecure(
    requestor: { id: string; role: 'admin' | 'member' },
    id: string,
  ) {
    if (requestor.role !== 'admin' && requestor.id !== id) {
      throw new UnauthorizedException();
    }
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        nationalId: true,
        profileImageUrl: true,
        profileCompleted: true,
        role: true,
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException();
    return user;
  }

  async updateProfile(userId: string, updateData: {
    phone?: string;
    address?: string;
    profileImageUrl?: string;
  }) {
    try {
      // Update user profile
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          phone: updateData.phone,
          address: updateData.address,
          profileImageUrl: updateData.profileImageUrl,
          profileCompleted: true,
        },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          address: true,
          profileImageUrl: true,
          profileCompleted: true,
        },
      });

      // Create notification for profile update
      await this.prisma.notification.create({
        data: {
          userId: userId,
          type: 'profile_update',
          title: 'Profile Updated',
          message: 'Your profile has been updated successfully.',
        },
      });

      return {
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser,
      };
    } catch (error) {
      console.error('Profile update error:', error);
      return {
        success: false,
        message: 'Failed to update profile. Please try again.',
      };
    }
  }
}
