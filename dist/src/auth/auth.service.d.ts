import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class AuthService {
    private prisma;
    private jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    private hash;
    private verifyHash;
    register(input: {
        email: string;
        password: string;
        name?: string;
        phone?: string;
        nationalId?: string;
        role?: 'admin' | 'member' | 'treasurer';
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            uid: string;
            email: string;
            name: string | null;
            phone: string | null;
            nationalId: string | null;
            profileCompleted: boolean;
            role: import("@prisma/client").$Enums.Role;
            status: string;
        };
    }>;
    login(input: {
        email: string;
        password: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            uid: string;
            email: string;
            name: string | null;
            phone: string | null;
            nationalId: string | null;
            profileImageUrl: string | null;
            profileCompleted: boolean;
            role: import("@prisma/client").$Enums.Role;
            status: string;
        };
    }>;
    refresh(input: {
        refreshToken: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    requestPasswordReset(email: string): Promise<{
        ok: boolean;
    }>;
    resetPassword(input: {
        token: string;
        newPassword: string;
    }): Promise<{
        ok: boolean;
    }>;
    private issueTokens;
    private saveRefreshToken;
}
