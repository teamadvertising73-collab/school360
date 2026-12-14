import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AttendanceController } from './attendance.controller';

@Module({ imports: [PrismaModule], controllers: [AttendanceController] })
export class AttendanceModule {}
