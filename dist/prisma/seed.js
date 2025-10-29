"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function sample(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function chance(p) {
    return Math.random() < p;
}
function pad(n) {
    return String(n).padStart(2, '0');
}
function ymd(date) {
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function lastMonths(months) {
    const dates = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, randInt(1, 28));
        dates.push(d);
    }
    return dates;
}
const FIRST_NAMES = [
    'John', 'Mary', 'James', 'Lucy', 'Daniel', 'Grace', 'Amina', 'Peter',
    'Ann', 'Joseph', 'Kevin', 'Faith', 'Brian', 'Mercy', 'David', 'Alice', 'Winnie', 'Sam', 'Ruth', 'Dennis'
];
const LAST_NAMES = [
    'Mwangi', 'Wanjiru', 'Omondi', 'Kamau', 'Otieno', 'Njeri', 'Odhiambo', 'Mutua',
    'Chebet', 'Kariuki', 'Ouma', 'Onyango', 'Koech', 'Mugo', 'Wachira', 'Kilonzo'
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
    const passwordHash = await bcrypt.hash('Password123!', 12);
    const usersData = [];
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
    const ownerId = usersData[0].id;
    const chama = await prisma.chama.upsert({
        where: { id: 'chama_main' },
        update: { name: 'Main Chama', description: 'Auto-generated', ownerId },
        create: { id: 'chama_main', name: 'Main Chama', description: 'Auto-generated', ownerId },
    });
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
    const monthDates = lastMonths(MONTHS);
    const txnCreate = [];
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
                type: 'deposit',
                amount: new client_1.Prisma.Decimal(Math.max(0, amount).toFixed(2)),
                notes,
                createdAt: md,
            });
        }
    }
    for (let i = 0; i < txnCreate.length; i += 500) {
        const slice = txnCreate.slice(i, i + 500);
        await prisma.transaction.createMany({ data: slice, skipDuplicates: true });
    }
    console.log(`[seed] Transactions created: ${txnCreate.length}`);
    const mtCreates = [];
    for (const u of usersData) {
        for (const md of monthDates) {
            const willPay = chance(0.85);
            const status = willPay ? 'completed' : chance(0.6) ? 'pending' : 'overdue';
            const amount = willPay ? MONTHLY_CONTRIB + randInt(-1000, 1000) : 0;
            const id = `mt-${u.id}-contrib-${ymd(md)}`;
            mtCreates.push({
                id,
                memberId: u.id,
                type: 'contribution',
                amount: new client_1.Prisma.Decimal(Math.max(0, amount).toFixed(2)),
                status,
                date: md,
                method: sample(['mpesa', 'bank', 'cash']),
                reference: `REF-${randInt(100000, 999999)}`,
            });
        }
    }
    const activeUsers = usersData.filter((u) => u.status === 'active');
    const loansTarget = Math.floor(activeUsers.length * LOAN_RATIO);
    const loans = [];
    for (let i = 0; i < loansTarget; i++) {
        const u = activeUsers[randInt(0, activeUsers.length - 1)];
        const principal = randInt(8000, 60000);
        const rate = sample([8, 10, 12]);
        const statuses = ['active', 'pending', 'paid_off', 'rejected'];
        const status = sample(statuses);
        const start = new Date();
        start.setMonth(start.getMonth() - randInt(0, 12));
        const due = new Date(start.getFullYear(), start.getMonth() + sample([2, 3, 6]), start.getDate());
        const id = `loan-${u.id}-${ymd(start)}`;
        loans.push({
            id,
            memberId: u.id,
            chamaId: chama.id,
            principalAmount: new client_1.Prisma.Decimal(principal.toFixed(2)),
            interestRate: rate,
            remainingBalance: new client_1.Prisma.Decimal(principal.toFixed(2)),
            amountRepaid: new client_1.Prisma.Decimal('0'),
            status,
            dateRequested: start,
            dueDate: due,
        });
    }
    for (let i = 0; i < loans.length; i += 500) {
        const slice = loans.slice(i, i + 500);
        await prisma.loan.createMany({ data: slice, skipDuplicates: true });
    }
    console.log(`[seed] Loans created: ${loans.length}`);
    const notifications = [];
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
//# sourceMappingURL=seed.js.map