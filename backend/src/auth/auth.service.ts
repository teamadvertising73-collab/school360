import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
      include: { school: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const normalizedSchoolId = dto.schoolId?.trim().toUpperCase();

    if (user.role !== 'SUPER_ADMIN') {
      if (!normalizedSchoolId || user.school?.schoolId !== normalizedSchoolId) {
        throw new UnauthorizedException('Invalid School ID');
      }
      if (!user.school?.isActive) {
        throw new UnauthorizedException('School account is inactive');
      }
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
      schoolId: user.school?.schoolId ?? null,
    });

    const { password: _password, ...safeUser } = user;

    return {
      accessToken,
      user: safeUser,
    };
  }
}
