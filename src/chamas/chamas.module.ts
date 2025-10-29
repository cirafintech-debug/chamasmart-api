import { Module } from '@nestjs/common';
import { ChamasController } from './chamas.controller';
import { ChamasService } from './chamas.service';

@Module({
  controllers: [ChamasController],
  providers: [ChamasService],
})
export class ChamasModule {}
