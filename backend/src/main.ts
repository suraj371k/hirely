import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 4000;
  const frontendOrigin =
    process.env.FRONTEND_ORIGIN ??
    (process.env.NODE_ENV === 'production' ? undefined : 'http://localhost:3000');

  if (!frontendOrigin) {
    throw new Error('FRONTEND_ORIGIN must be set in production');
  }

  // Validate every DTO (class-validator): strip unknown fields, reject extras,
  // and convert plain JSON/query values into DTO instances and declared types.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.use(cookieParser());

  app.enableCors({
    origin: frontendOrigin,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1', {
    exclude: [
      {
        path: 'health',
        method: RequestMethod.GET,
      },
    ],
  });
  await app.listen(port);

  console.log(`Server is running on port ${port}`);
}
bootstrap();
