import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ClassesController } from './classes.controller';

@Module({ imports: [PrismaModule], controllers: [ClassesController] })
export class ClassesModule {}
