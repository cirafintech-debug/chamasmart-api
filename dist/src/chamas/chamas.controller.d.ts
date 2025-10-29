import { ChamasService } from './chamas.service';
declare class CreateChamaDto {
    name: string;
    description?: string;
}
declare class CreateTransactionDto {
    type: 'deposit' | 'withdraw';
    amount: number;
    notes?: string;
}
export declare class ChamasController {
    private readonly chamas;
    constructor(chamas: ChamasService);
    list(req: any): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }[]>;
    create(req: any, dto: CreateChamaDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }>;
    getById(id: string, req: any): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        ownerId: string;
    }>;
    createTransaction(id: string, req: any, dto: CreateTransactionDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        chamaId: string;
        type: import("@prisma/client").$Enums.TransactionType;
        amount: import("@prisma/client/runtime/library").Decimal;
        notes: string | null;
    }>;
}
export {};
