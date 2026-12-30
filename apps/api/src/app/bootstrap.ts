import { NestFactory } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { Express } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';

import { AppModule } from '../app.module';

export function setupApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix('api', { exclude: ['health'] });
  app.useGlobalPipes(new ZodValidationPipe());
  // Em stg/prd, CORS_ORIGIN vem do SSM (app/cors-origin) e aceita várias origens separadas por vírgula.
  // Sem ela (desenvolvimento local), qualquer origem é aceita.
  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim());
  app.enableCors(corsOrigin ? { origin: corsOrigin } : undefined);
  return app;
}

export async function bootstrapLocal(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  setupApp(app);
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running locally on port: ${port}`);
}

export async function bootstrapLambda(expressInstance: Express): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressInstance));
  setupApp(app);
  return app;
}
