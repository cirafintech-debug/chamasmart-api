import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChamasService } from './chamas.service';

class CreateChamaDto {
  name: string;
  description?: string;
}

class CreateTransactionDto {
  type: 'deposit' | 'withdraw';
  amount: number;
  notes?: string;
}

@ApiTags('chamas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chamas')
export class ChamasController {
  constructor(private readonly chamas: ChamasService) {}

  @Get()
  list(@Req() req: any) {
    return this.chamas.listForUser(req.user.userId);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateChamaDto) {
    return this.chamas.createChama(req.user.userId, dto);
  }

  @Get(':id')
  getById(@Param('id') id: string, @Req() req: any) {
    return this.chamas.getChama(req.user.userId, id);
  }

  @Post(':id/transactions')
  createTransaction(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: CreateTransactionDto,
  ) {
    return this.chamas.createTransaction(req.user.userId, id, dto);
  }
}
