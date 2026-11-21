// Writes openapi.json without starting the server.   Run:  npm run openapi
import { NestFactory } from '@nestjs/core';
import { writeFile } from 'node:fs/promises';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { buildOpenApiDocument } from './swagger.setup.js';

const app = await NestFactory.create(AppModule, { logger: false });
configureApp(app); // same prefix and pipes as main.ts, so paths read /api/...
await app.init();

const document = buildOpenApiDocument(app);
await writeFile('openapi.json', JSON.stringify(document, null, 2) + '\n');
console.log(`openapi.json written: ${Object.keys(document.paths).length} paths`);

await app.close();