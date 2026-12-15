import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';   
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSchoolDto } from './dto/create-school.dto';
import { SchoolsService } from './schools.service';

@Controller('schools')
@UseGuards(JwtAuthGuard)
export class SchoolsController {
  constructor(private readonly schools: SchoolsService) {}

  private ensureSuperAdmin(request: any) {
    if (request.user?.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only Super Admin can manage schools.');
    }
  }

  @Get('my-school')
  getMySchool(@Req() request: any) {
    return this.schools.findMySchool(request.user.sub);
  }

  @Post()
  create(@Req() request: any, @Body() dto: CreateSchoolDto) {
    this.ensureSuperAdmin(request);
    return this.schools.create(dto);
  }

  @Get()
  findAll(@Req() request: any) {
    this.ensureSuperAdmin(request);
    return this.schools.findAll();
  }
}
