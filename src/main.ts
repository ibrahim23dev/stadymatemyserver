import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.use(helmet());
  app.setGlobalPrefix(config.get('API_PREFIX', 'api/v1'));
  const origins = config.get<string>('CORS_ORIGINS', 'http://localhost:3000').split(',').map((value) => value.trim());
  app.enableCors({ origin: origins, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  if (config.get<boolean>('SWAGGER_ENABLED', config.get('NODE_ENV') !== 'production')) {
    const swagger = new DocumentBuilder()
      .setTitle('StudyMate API')
      .setDescription(
        [
          'StudyMate REST API documentation.',
          '',
          '**Public APIs** require no token. **Student Dashboard** APIs require a STUDENT bearer token. **Admin** APIs require an ADMIN bearer token.',
          '',
          'Public registration always creates a STUDENT. Administrative accounts are provisioned directly through the controlled database/bootstrap process.',
        ].join('\n'),
      )
      .setVersion('1.0.0')
      .addBearerAuth(
        { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Paste the access token returned by POST /auth/login.' },
        'bearer',
      )
      .addTag('Authentication', 'Registration, login, token rotation and authenticated account security.')
      .addTag('Public Universities — No Token Required', 'Published university discovery APIs available to everyone.')
      .addTag('Public Catalog — No Token Required', 'Published destinations, programs, scholarships, FAQs and website content.')
      .addTag('Public Forms — No Token Required', 'Public contact and consultation request submission.')
      .addTag('Student Dashboard', 'STUDENT-only profile, saved universities, applications, notifications and consultations.')
      .addTag('Admin Dashboard & Operations', 'ADMIN-only dashboard, student management and application processing.')
      .addTag('Admin Universities & Catalog', 'ADMIN-only university creation, editing, publication and archival.')
      .addTag('Health', 'Application liveness and database readiness checks.')
      .build();
    const document = SwaggerModule.createDocument(app, swagger, {
      deepScanRoutes: true,
      operationIdFactory: (controllerKey, methodKey) => `${controllerKey}_${methodKey}`,
    });
    SwaggerModule.setup('docs', app, document, {
      jsonDocumentUrl: 'docs-json',
      yamlDocumentUrl: 'docs-yaml',
      customSiteTitle: 'StudyMate API Documentation',
      customCss: `
        .swagger-ui .topbar { display: none; }
        .swagger-ui .models, .swagger-ui section.models { display: none !important; }
        .swagger-ui .info { margin: 32px 0 24px; }
        .swagger-ui .info .title { color: #12372a; font-weight: 750; }
        .swagger-ui .scheme-container { border-radius: 12px; box-shadow: 0 4px 18px rgba(18,55,42,.08); }
        .swagger-ui .opblock-tag { color: #12372a; font-weight: 700; }
        .swagger-ui .opblock { border-radius: 10px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.04); }
      `,
      swaggerOptions: {
        persistAuthorization: false,
        displayRequestDuration: true,
        filter: true,
        docExpansion: 'list',
        defaultModelsExpandDepth: -1,
        defaultModelExpandDepth: -1,
        tryItOutEnabled: false,
      },
    });
  }
  app.enableShutdownHooks();
  await app.listen(config.get<number>('PORT', 3001));
}
void bootstrap();
