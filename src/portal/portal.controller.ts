import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('portal')
export class PortalController {
  constructor(private prisma: PrismaService) {}

  // ✅ Keep both methods INSIDE the class
  @Get('dashboard')
  async dashboard() {
    const [users, tx, loans] = await Promise.all([
      this.prisma.user.findMany(),
      this.prisma.memberTransaction.findMany(),
      this.prisma.loan.findMany(),
    ]);
    const totalMembers = users.length;
    const activeMembers = users.filter(
      (u) => (u.status || '').toLowerCase() === 'active',
    ).length;
    const totalSavings = tx
      .filter(
        (t) =>
          t.type === 'contribution' &&
          (t.status || '').toLowerCase() === 'completed',
      )
      .reduce((s, t) => s + Number(t.amount), 0);
    const totalLoans = loans
      .filter((l) => (l.status || '').toLowerCase() === 'active')
      .reduce((s, l) => s + Number(l.principalAmount), 0);
    const pendingLoans = loans.filter(
      (l) => (l.status || '').toLowerCase() === 'pending',
    ).length;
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

  @Get('loan-repayments')
  async loanRepayments() {
    const [loans, tx] = await Promise.all([
      this.prisma.loan.findMany(),
      this.prisma.memberTransaction.findMany({
        where: {
          type: 'repayment',
          status: { in: ['completed', 'paid'] } as any,
        },
      }),
    ]);
    const map: Record<
      string,
      { month: string; issued: number; repaid: number }
    > = {} as any;
    const push = (
      d: Date,
      f: (x: { issued: number; repaid: number }) => void,
    ) => {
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
    const data = Object.values(map).sort((a, b) =>
      a.month < b.month ? -1 : 1,
    );
    return { data };
  }
}
