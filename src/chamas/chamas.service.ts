import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ChamasService {
  constructor(private prisma: PrismaService) {}

  async listForUser(userId: string) {
    return this.prisma.chama.findMany({
      where: { memberships: { some: { userId } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createChama(
    userId: string,
    data: { name: string; description?: string },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const chama = await tx.chama.create({
        data: {
          name: data.name,
          description: data.description,
          ownerId: userId,
        },
      });
      await tx.membership.create({
        data: { userId, chamaId: chama.id, role: 'admin' },
      });
      return chama;
    });
  }

  async getChama(userId: string, id: string) {
    const member = await this.prisma.membership.findUnique({
      where: { userId_chamaId: { userId, chamaId: id } },
    });
    if (!member) throw new ForbiddenException();
    const chama = await this.prisma.chama.findUnique({ where: { id } });
    if (!chama) throw new NotFoundException();
    return chama;
  }

  async createTransaction(
    userId: string,
    chamaId: string,
    data: { type: 'deposit' | 'withdraw'; amount: number; notes?: string },
  ) {
    const member = await this.prisma.membership.findUnique({
      where: { userId_chamaId: { userId, chamaId } },
    });
    if (!member) throw new ForbiddenException();
    return this.prisma.transaction.create({
      data: {
        chamaId,
        userId,
        type: data.type,
        amount: data.amount.toString(),
        notes: data.notes,
      } as any,
    });
  }
}
