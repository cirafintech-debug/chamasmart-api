"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByIdSecure(requestor, id) {
        if (requestor.role !== 'admin' && requestor.id !== id) {
            throw new common_1.UnauthorizedException();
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
        if (!user)
            throw new common_1.NotFoundException();
        return user;
    }
    async updateProfile(userId, updateData) {
        try {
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
        }
        catch (error) {
            console.error('Profile update error:', error);
            return {
                success: false,
                message: 'Failed to update profile. Please try again.',
            };
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map