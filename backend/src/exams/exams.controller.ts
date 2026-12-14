import { Body, Controller, Delete, ForbiddenException, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('exams')
@UseGuards(JwtAuthGuard)
export class ExamsController {
  constructor(private readonly prisma: PrismaService) {}

  private async getStaffSchool(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId }, include: { school: true } });
    if (!u || !u.school || (u.role !== 'SCHOOL_ADMIN' && u.role !== 'TEACHER')) {
      throw new ForbiddenException('Access denied.');
    }
    return u.school;
  }

  @Get('me')
  async myResults(@Req() req: any) {
    return this.prisma.examResult.findMany({
      where: { studentId: req.user.sub },
      include: { schoolClass: { select: { id: true, name: true, section: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get()
  async list(@Req() req: any) {
    const school = await this.getStaffSchool(req.user.sub);
    return this.prisma.examResult.findMany({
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
    @Body()
    body: {
      studentId: string;
      classId?: string;
      examName: string;
      subject: string;
      marksObtained: number;
      totalMarks?: number;
    },
  ) {
    const school = await this.getStaffSchool(req.user.sub);
    return this.prisma.examResult.create({
      data: {
        schoolId: school.id,
        studentId: body.studentId,
        classId: body.classId || null,
        examName: body.examName.trim(),
        subject: body.subject.trim(),
        marksObtained: Number(body.marksObtained),
        totalMarks: Number(body.totalMarks || 100),
      },
    });
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const school = await this.getStaffSchool(req.user.sub);
    await this.prisma.examResult.deleteMany({ where: { id, schoolId: school.id } });
    return { deleted: true, id };
  }
}
