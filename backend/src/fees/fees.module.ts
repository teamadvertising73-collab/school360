import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FeesController } from './fees.controller';

@Module({ imports: [PrismaModule], controllers: [FeesController] })
export class FeesModule {}
