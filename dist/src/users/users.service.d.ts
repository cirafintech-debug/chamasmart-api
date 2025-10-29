import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findByIdSecure(requestor: {
        id: string;
        role: 'admin' | 'member';
    }, id: string): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        email: string;
        phone: string | null;
        address: string | null;
        nationalId: string | null;
        profileImageUrl: string | null;
        profileCompleted: boolean;
    }>;
    updateProfile(userId: string, updateData: {
        phone?: string;
        address?: string;
        profileImageUrl?: string;
    }): Promise<{
        success: boolean;
        message: string;
        user: {
            id: string;
            name: string | null;
            email: string;
            phone: string | null;
            address: string | null;
            profileImageUrl: string | null;
            profileCompleted: boolean;
        };
    } | {
        success: boolean;
        message: string;
        user?: undefined;
    }>;
}
