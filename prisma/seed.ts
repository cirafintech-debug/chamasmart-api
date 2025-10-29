import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function sample<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function chance(p: number) {
  return Math.random() < p;
}
function pad(n: number) {
  return String(n).padStart(2, '0');
}
function ymd(date: Date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function lastMonths(months: number): Date[] {
  const dates: Date[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, randInt(1, 28));
    dates.push(d);
  }
  return dates;
}

const FIRST_NAMES = [
  'John','Mary','James','Lucy','Daniel','Grace','Amina','Peter',
  'Ann','Joseph','Kevin','Faith','Brian','Mercy','David','Alice','Winnie','Sam','Ruth','Dennis'
];
const LAST_NAMES = [
  'Mwangi','Wanjiru','Omondi','Kamau','Otieno','Njeri','Odhiambo','Mutua',
  'Chebet','Kariuki','Ouma','Onyango','Koech','Mugo','Wachira','Kilonzo'
];
function makeName() {
  return `${sample(FIRST_NAMES)} ${sample(LAST_NAMES)}`;
}
function makePhone() {
  return `+2547${randInt(10, 99)} ${pad(randInt(100, 999))} ${pad(randInt(100, 999))}`;
}

async function main() {
  const USERS_COUNT = Number(process.env.SEED_USERS || 100);
  const MONTHS = Number(process.env.SEED_MONTHS || 18);
  const LOAN_RATIO = Number(process.env.SEED_LOAN_RATIO || 0.35);
  const MONTHLY_CONTRIB = Number(process.env.SEED_MONTHLY_CONTRIB || 5000);

  console.time('[seed] total');

  // Group settings
  await prisma.group.upsert({
    where: { id: 'main' },
    update: {
      name: 'Tujenge Pamoja Chama',
      monthlyContribution: MONTHLY_CONTRIB,
      meetingSchedule: 'Every First Saturday of the Month',
      description: 'Auto-generated test group',
    },
    create: {
      id: 'main',
      name: 'Tujenge Pamoja Chama',
      monthlyContribution: MONTHLY_CONTRIB,
      meetingSchedule: 'Every First Saturday of the Month',
      description: 'Auto-generated test group',
    },
  });

  // Users
  const passwordHash = await bcrypt.hash('Password123!', 12);
  const usersData: {
    id: string;
    email: string;
    password: string;
    name: string;
    phone: string;
    role: 'admin' | 'member';
    status: string;
    dateJoined: Date;
  }[] = [];

  for (let i = 0; i < USERS_COUNT; i++) {
    const id = `u_${String(i).padStart(4, '0')}`;
    const role = i === 0 ? 'admin' : 'member';
    const status = chance(0.92) ? 'active' : 'inactive';
    const d = new Date();
    d.setMonth(d.getMonth() - randInt(0, 18));
    usersData.push({
      id,
      email: `${id}@example.com`,
      password: passwordHash,
      name: makeName(),
      phone: makePhone(),
      role,
      status,
      dateJoined: d,
    });
  }

  await prisma.user.createMany({ data: usersData, skipDuplicates: true });
  console.log(`[seed] Users upserted: ${usersData.length}`);

  // Chama owned by first user (admin)
  const ownerId = usersData[0].id;
  const chama = await prisma.chama.upsert({
    where: { id: 'chama_main' },
    update: { name: 'Main Chama', description: 'Auto-generated', ownerId },
    create: { id: 'chama_main', name: 'Main Chama', description: 'Auto-generated', ownerId },
  });

  // Memberships
  const memberships = usersData.map((u) => ({
    userId: u.id,
    chamaId: chama.id,
    role: u.role,
  }));

  for (const m of memberships) {
    await prisma.membership.upsert({
      where: { userId_chamaId: { userId: m.userId, chamaId: m.chamaId } },
      update: { role: m.role },
      create: m,
    });
  }
  console.log(`[seed] Memberships upserted: ${memberships.length}`);

  // Transactions: monthly contributions per user
  const monthDates = lastMonths(MONTHS);
  const txnCreate: any[] = [];

  for (const u of usersData) {
    for (const md of monthDates) {
      const willPay = chance(0.85);
      const amount = willPay ? MONTHLY_CONTRIB + randInt(-1000, 1000) : 0;
      const notes = willPay ? 'Monthly contribution' : 'Missed contribution';
      const id = `txn-${u.id}-contrib-${ymd(md)}`;
      txnCreate.push({
        id,
        chamaId: chama.id,
        userId: u.id,
        type: 'deposit' as const,
        amount: new Prisma.Decimal(Math.max(0, amount).toFixed(2)),
        notes,
        createdAt: md,
      });
    }
  }

  // Bulk create in chunks to avoid exceeding parameter limits
  for (let i = 0; i < txnCreate.length; i += 500) {
    const slice = txnCreate.slice(i, i + 500);
    await prisma.transaction.createMany({ data: slice, skipDuplicates: true });
  }
  console.log(`[seed] Transactions created: ${txnCreate.length}`);

  // MemberTransaction: contributions and repayments
  const mtCreates: any[] = [];
  for (const u of usersData) {
    for (const md of monthDates) {
      const willPay = chance(0.85);
      const status = willPay ? 'completed' : chance(0.6) ? 'pending' : 'overdue';
      const amount = willPay ? MONTHLY_CONTRIB + randInt(-1000, 1000) : 0;
      const id = `mt-${u.id}-contrib-${ymd(md)}`;
      mtCreates.push({
        id,
        memberId: u.id,
        type: 'contribution' as const,
        amount: new Prisma.Decimal(Math.max(0, amount).toFixed(2)),
        status,
        date: md,
        method: sample(['mpesa', 'bank', 'cash']),
        reference: `REF-${randInt(100000, 999999)}`,
      });
    }
  }

  // ✅ Correct loan generation block (no duplicates)
  const activeUsers = usersData.filter((u) => u.status === 'active');
  const loansTarget = Math.floor(activeUsers.length * LOAN_RATIO);
  const loans: any[] = [];

  for (let i = 0; i < loansTarget; i++) {
    const u = activeUsers[randInt(0, activeUsers.length - 1)];
    const principal = randInt(8000, 60000);
    const rate = sample([8, 10, 12]);
    const statuses = ['active', 'pending', 'paid_off', 'rejected'];
    const status = sample(statuses);
    const start = new Date();
    start.setMonth(start.getMonth() - randInt(0, 12));
    const due = new Date(
      start.getFullYear(),
      start.getMonth() + sample([2, 3, 6]),
      start.getDate()
    );
    const id = `loan-${u.id}-${ymd(start)}`;

    loans.push({
      id,
      memberId: u.id,
      chamaId: chama.id, 
      principalAmount: new Prisma.Decimal(principal.toFixed(2)),
      interestRate: rate,
      remainingBalance: new Prisma.Decimal(principal.toFixed(2)),
      amountRepaid: new Prisma.Decimal('0'),
      status,
      dateRequested: start,
      dueDate: due,
    });
  }

  // Bulk insert loans
  for (let i = 0; i < loans.length; i += 500) {
    const slice = loans.slice(i, i + 500);
    await prisma.loan.createMany({ data: slice, skipDuplicates: true });
  }
  console.log(`[seed] Loans created: ${loans.length}`);

  // Notifications (few per user)
  const notifications: any[] = [];
  for (const u of usersData) {
    const n = randInt(1, 3);
    for (let i = 0; i < n; i++) {
      notifications.push({
        id: `ntf-${u.id}-${i}`,
        userId: u.id,
        type: sample(['info', 'warning', 'success']),
        title: sample(['Payment received', 'Contribution due', 'Loan update']),
        message: 'Auto-generated notification',
        read: chance(0.3),
      });
    }
  }

  for (let i = 0; i < notifications.length; i += 500) {
    await prisma.notification.createMany({
      data: notifications.slice(i, i + 500),
      skipDuplicates: true,
    });
  }
  console.log(`[seed] Notifications created: ${notifications.length}`);

  console.timeEnd('[seed] total');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
