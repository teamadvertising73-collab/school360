import { Body, Controller, ForbiddenException, Get, Post, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('classes')
@UseGuards(JwtAuthGuard)
export class ClassesController {
  constructor(private readonly prisma: PrismaService) {}

  private async getSchool(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId }, include: { school: true } });
    if (!u || !u.school || (u.role !== 'SCHOOL_ADMIN' && u.role !== 'TEACHER')) {
      throw new ForbiddenException('Access denied.');
    }
    return u.school;
  }

  @Get()
  async findAll(@Req() req: any) {
    const school = await this.getSchool(req.user.sub);
    return this.prisma.schoolClass.findMany({
      where: { schoolId: school.id },
      orderBy: [{ name: 'asc' }, { section: 'asc' }],
    });
  }

  @Post()
  async create(@Req() req: any, @Body() body: { name: string; section?: string }) {
    const school = await this.getSchool(req.user.sub);
    return this.prisma.schoolClass.create({
      data: {
        schoolId: school.id,
        name: body.name.trim(),
        section: (body.section || 'A').trim().toUpperCase(),
      },
    });
  }
}
