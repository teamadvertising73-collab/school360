import { Body, Controller, ForbiddenException, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly prisma: PrismaService) {}

  private async getStaffSchool(userId: string) {
    const u = await this.prisma.user.findUnique({ where: { id: userId }, include: { school: true } });
    if (!u || !u.school || (u.role !== 'SCHOOL_ADMIN' && u.role !== 'TEACHER')) {
      throw new ForbiddenException('Access denied.');
    }
    return u.school;
  }

  @Get('me')
  async myAttendance(@Req() req: any) {
    return this.prisma.attendance.findMany({
      where: { studentId: req.user.sub },
      include: {
        schoolClass: { select: { id: true, name: true, section: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  @Get()
  async list(@Req() req: any, @Query('date') date?: string) {
    const school = await this.getStaffSchool(req.user.sub);
    return this.prisma.attendance.findMany({
      where: { schoolId: school.id, ...(date ? { date } : {}) },
      include: {
        student: { select: { id: true, name: true, email: true } },
        schoolClass: { select: { id: true, name: true, section: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  async mark(
    @Req() req: any,
    @Body() body: { classId: string; studentId: string; date: string; status: 'PRESENT' | 'ABSENT' | 'LATE' },
  ) {
    const school = await this.getStaffSchool(req.user.sub);
    return this.prisma.attendance.upsert({
      where: {
        schoolId_classId_studentId_date: {
          schoolId: school.id,
          classId: body.classId,
          studentId: body.studentId,
          date: body.date,
        },
      },
      update: { status: body.status },
      create: {
        schoolId: school.id,
        classId: body.classId,
        studentId: body.studentId,
        date: body.date,
        status: body.status,
      },
    });
  }
}
