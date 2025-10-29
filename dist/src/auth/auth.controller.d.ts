import { AuthService } from './auth.service';
declare class RegisterDto {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    nationalId?: string;
    role?: 'admin' | 'member';
}
declare class LoginDto {
    email: string;
    password: string;
}
declare class RefreshDto {
    refreshToken: string;
}
declare class RequestResetDto {
    email: string;
}
declare class ResetPasswordDto {
    token: string;
    newPassword: string;
}
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    register(dto: RegisterDto): Promise<{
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
    login(dto: LoginDto): Promise<{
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
    refresh(dto: RefreshDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    requestReset(dto: RequestResetDto): Promise<{
        ok: boolean;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        ok: boolean;
    }>;
}
export {};
