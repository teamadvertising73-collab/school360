import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSchoolDto } from './dto/create-school.dto';

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSchoolDto) {
    const schoolId = `SCH-${randomBytes(4).toString('hex').toUpperCase()}`;
    const normalizedAdminEmail = dto.adminEmail.trim().toLowerCase();
    const normalizedSchoolEmail = dto.schoolEmail?.trim().toLowerCase() || null;

    const existingAdmin = await this.prisma.user.findUnique({
      where: { email: normalizedAdminEmail },
    });

    if (existingAdmin) {
      throw new ForbiddenException('Admin email is already registered.');
    }

    if (normalizedSchoolEmail) {
      const existingSchool = await this.prisma.school.findUnique({
        where: { email: normalizedSchoolEmail },
      });

      if (existingSchool) {
        throw new ConflictException('School email is already registered.');
      }
    }

    const hashedPassword = await bcrypt.hash(dto.adminPassword, 12);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const school = await tx.school.create({
          data: {
            schoolId,
            name: dto.schoolName.trim(),
            email: normalizedSchoolEmail,
          },
        });

        const admin = await tx.user.create({
          data: {
            name: dto.adminName.trim(),
            email: normalizedAdminEmail,
            password: hashedPassword,
            role: 'SCHOOL_ADMIN',
            schoolId: school.id,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        });

        return {
          message: 'School and School Admin created successfully.',
          school,
          admin,
        };
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('School or admin email already exists.');
      }
      throw err;
    }
  }

  async findAll() {
    return this.prisma.school.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { users: true } },
      },
    });
  }

  async findMySchool(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        school: {
          include: {
            _count: { select: { users: true } },
          },
        },
      },
    });

    if (!user || !user.school) {
      return null;
    }

    return user.school;
  }
}
