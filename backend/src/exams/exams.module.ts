import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ExamsController } from './exams.controller';

@Module({ imports: [PrismaModule], controllers: [ExamsController] })
export class ExamsModule {}
