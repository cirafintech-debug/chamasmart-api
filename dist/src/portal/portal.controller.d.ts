import { PrismaService } from '../prisma/prisma.service';
export declare class PortalController {
    private prisma;
    constructor(prisma: PrismaService);
    dashboard(): Promise<{
        stats: {
            totalMembers: number;
            activeMembers: number;
            totalSavings: number;
            totalLoans: number;
            pendingLoans: number;
        };
    }>;
    loanRepayments(): Promise<{
        data: {
            month: string;
            issued: number;
            repaid: number;
        }[];
    }>;
}
