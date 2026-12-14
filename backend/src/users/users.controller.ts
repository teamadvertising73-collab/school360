import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSchoolUserDto } from './dto/create-school-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateSchoolUserDto) {
    return this.users.createForSchool(req.user.sub, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.users.listForSchool(req.user.sub);
  }
}
