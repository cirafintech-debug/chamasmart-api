import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
export declare class ChamasService {
    private prisma;
    constructor(prisma: PrismaService);
    listForUser(userId: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }[]>;
    createChama(userId: string, data: {
        name: string;
        description?: string;
    }): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }>;
    getChama(userId: string, id: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }>;
    createTransaction(userId: string, chamaId: string, data: {
        type: 'deposit' | 'withdraw';
        amount: number;
        notes?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        chamaId: string;
        type: import("@prisma/client").$Enums.TransactionType;
        amount: Prisma.Decimal;
        notes: string | null;
    }>;
}
