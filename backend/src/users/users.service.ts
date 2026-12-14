import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSchoolUserDto } from './dto/create-school-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private async getUserSchool(userId: string, allowedRoles: string[]) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { school: true },
    });

    if (!user || !allowedRoles.includes(user.role) || !user.school) {
      throw new ForbiddenException('Access denied.');
    }

    return user.school;
  }

  async createForSchool(adminUserId: string, dto: CreateSchoolUserDto) {
    const school = await this.getUserSchool(adminUserId, ['SCHOOL_ADMIN']);
    const email = dto.email.trim().toLowerCase();

    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) {
      throw new ConflictException('Email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        password: hashedPassword,
        role: dto.role,
        schoolId: school.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async listForSchool(userId: string) {
    const school = await this.getUserSchool(userId, ['SCHOOL_ADMIN', 'TEACHER']);

    return this.prisma.user.findMany({
      where: {
        schoolId: school.id,
        role: { in: ['TEACHER', 'STUDENT'] },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }
}
