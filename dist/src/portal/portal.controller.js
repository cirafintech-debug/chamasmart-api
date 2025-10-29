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
exports.PortalController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PortalController = class PortalController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async dashboard() {
        const [users, tx, loans] = await Promise.all([
            this.prisma.user.findMany(),
            this.prisma.memberTransaction.findMany(),
            this.prisma.loan.findMany(),
        ]);
        const totalMembers = users.length;
        const activeMembers = users.filter((u) => (u.status || '').toLowerCase() === 'active').length;
        const totalSavings = tx
            .filter((t) => t.type === 'contribution' &&
            (t.status || '').toLowerCase() === 'completed')
            .reduce((s, t) => s + Number(t.amount), 0);
        const totalLoans = loans
            .filter((l) => (l.status || '').toLowerCase() === 'active')
            .reduce((s, l) => s + Number(l.principalAmount), 0);
        const pendingLoans = loans.filter((l) => (l.status || '').toLowerCase() === 'pending').length;
        return {
            stats: {
                totalMembers,
                activeMembers,
                totalSavings,
                totalLoans,
                pendingLoans,
            },
        };
    }
    async loanRepayments() {
        const [loans, tx] = await Promise.all([
            this.prisma.loan.findMany(),
            this.prisma.memberTransaction.findMany({
                where: {
                    type: 'repayment',
                    status: { in: ['completed', 'paid'] },
                },
            }),
        ]);
        const map = {};
        const push = (d, f) => {
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            map[key] = map[key] || { month: key, issued: 0, repaid: 0 };
            f(map[key]);
        };
        for (const l of loans)
            if (l.dateRequested)
                push(new Date(l.dateRequested), (x) => (x.issued += Number(l.principalAmount)));
        for (const r of tx)
            if (r.date)
                push(new Date(r.date), (x) => (x.repaid += Number(r.amount)));
        const data = Object.values(map).sort((a, b) => a.month < b.month ? -1 : 1);
        return { data };
    }
};
exports.PortalController = PortalController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PortalController.prototype, "dashboard", null);
__decorate([
    (0, common_1.Get)('loan-repayments'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PortalController.prototype, "loanRepayments", null);
exports.PortalController = PortalController = __decorate([
    (0, common_1.Controller)('portal'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PortalController);
//# sourceMappingURL=portal.controller.js.map