import { INestApplication, ValidationPipe } from '@nestjs/common';

// Everything about the HTTP surface that main.ts AND the OpenAPI exporter must agree on.
// (If the exporter forgot the prefix, openapi.json would list /orders instead of /api/orders.)
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}