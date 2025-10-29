import { UsersService } from './users.service';
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    getById(id: string, req: any): Promise<{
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
    updateProfile(updateData: any, req: any): Promise<{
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
