import { Module } from '@nestjs/common';
import { PublicFormsController } from './public-forms.controller';
@Module({ controllers: [PublicFormsController] })
export class PublicFormsModule {}
