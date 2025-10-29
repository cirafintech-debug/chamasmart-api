import { Controller, Get, Param, Post, Body, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get(':id')
  getById(@Param('id') id: string, @Req() req: any) {
    return this.users.findByIdSecure(
      { id: req.user.userId, role: req.user.role },
      id,
    );
  }

  @Post('update-profile')
  updateProfile(@Body() updateData: any, @Req() req: any) {
    return this.users.updateProfile(req.user.userId, updateData);
  }
}
