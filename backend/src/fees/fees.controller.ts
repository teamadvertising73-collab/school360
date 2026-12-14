import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('fees')
@UseGuards(JwtAuthGuard)
export class FeesController {
  constructor(private readonly prisma: PrismaService) {}

  private async getSchool(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId }, include: { school: true } });
    if (!u || !u.school || u.role !== 'SCHOOL_ADMIN') {
      throw new ForbiddenException('Only School Admin can manage fees.');
    }
    return u.school;
  }

  @Get('me')
  async myFees(@Req() req: any) {
    return this.prisma.feeVoucher.findMany({
      where: { studentId: req.user.sub },
      include: {
        schoolClass: { select: { id: true, name: true, section: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get()
  async findAll(@Req() req: any) {
    const school = await this.getSchool(req.user.sub);
    return this.prisma.feeVoucher.findMany({
      where: { schoolId: school.id },
      include: {
        student: { select: { id: true, name: true, email: true } },
        schoolClass: { select: { id: true, name: true, section: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  async create(
    @Req() req: any,
    @Body() body: { studentId: string; classId?: string; month: string; amount: number },
  ) {
    const school = await this.getSchool(req.user.sub);
    return this.prisma.feeVoucher.create({
      data: {
        schoolId: school.id,
        studentId: body.studentId,
        classId: body.classId || null,
        month: body.month.trim(),
        amount: Number(body.amount),
        status: 'UNPAID',
      },
    });
  }

  @Patch(':id/pay')
  async markPaid(@Req() req: any, @Param('id') id: string) {
    const school = await this.getSchool(req.user.sub);
    return this.prisma.feeVoucher.updateMany({
      where: { id, schoolId: school.id },
      data: { status: 'PAID' },
    });
  }
}
