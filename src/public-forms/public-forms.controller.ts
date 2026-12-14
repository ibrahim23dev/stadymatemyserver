import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

class ContactDto {
  @IsString() @MinLength(2) @MaxLength(180) name!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsPhoneNumber() phone?: string;
  @IsOptional() @IsString() @MaxLength(200) subject?: string;
  @IsString() @MinLength(10) @MaxLength(5000) message!: string;
  @IsBoolean() consent!: boolean;
}
class ConsultationDto extends ContactDto {}

@ApiTags('Public Forms — No Token Required') @Controller()
export class PublicFormsController {
  constructor(private readonly prisma: PrismaService) {}
  @Post('contact-enquiries') async contact(@Body() body: ContactDto) { const { consent, ...data } = body; if (!consent) throw new BadRequestException('Consent is required'); const record = await this.prisma.contactEnquiry.create({ data: { ...data, source: 'PUBLIC_WEB' }, select: { id: true, createdAt: true } }); return { success: true, referenceId: record.id, receivedAt: record.createdAt }; }
  @Post('consultation-requests') async consultation(@Body() body: ConsultationDto) { const { consent, subject: _subject, ...data } = body; if (!consent) throw new BadRequestException('Consent is required'); const record = await this.prisma.consultation.create({ data, select: { id: true, createdAt: true } }); return { success: true, referenceId: record.id, receivedAt: record.createdAt }; }
}
