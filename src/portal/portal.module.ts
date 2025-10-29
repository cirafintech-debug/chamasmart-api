import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PortalController } from './portal.controller';

@Module({
  imports: [PrismaModule],
  controllers: [PortalController],
})
export class PortalModule {}
