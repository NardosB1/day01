import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

export const API_KEY_SCHEME = 'api-key';

const DESCRIPTION = `
Addis Eats delivers food from Addis Ababa restaurants to four areas of the city:
**Bole, Kazanchis, Piassa and Megenagna**. This API lets an app browse restaurants and
dishes and place delivery orders.

### Try it in two minutes
1. Click **Authorize** (top right), paste the API key, click **Authorize**, then **Close**.
   On a local machine the key is the \`API_KEY\` from your \`.env\` file (the course default is \`addis-eats-dev-key\`).
2. Open **POST /api/orders**, click **Try it out**, then **Execute**. The example order is already filled in.
3. Copy the \`id\` from the response and look the order up with **GET /api/orders/{id}**.

### Good to know
- **Money is in santim**: 100 santim = 1 ETB, always a whole number.
- **Every response carries an \`x-request-id\` header.** Quote it when you report a problem; it is also in the server logs.
  Send your own \`x-request-id\` and the same one comes back.
- **A call that takes longer than 5 seconds answers 408.**
- **401 means no key was sent; 403 means a key was sent and it is wrong.**
`.trim();

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Addis Eats API')
    .setDescription(DESCRIPTION)
    .setVersion('1.0')
    .addServer('http://localhost:3000', 'Local development')
    // The scheme (how to send the key) and the requirement (every call needs it).
    .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, API_KEY_SCHEME)
    .addSecurityRequirements(API_KEY_SCHEME)
    .addTag('orders', 'Place orders and look them up.')
    .addTag('dishes', 'The dishes on every menu.')
    .addTag('restaurants', 'The restaurants, and each restaurant\'s menu.')
    .addTag('demo', 'Routes that exist to demonstrate the timeout and role checks.')
    .addTag('system', 'Is the API up?')
    .build();

  return SwaggerModule.createDocument(app, config);
}

// Mounted at /docs (the JSON at /docs-json). Not under the /api prefix.
export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('docs', app, buildOpenApiDocument(app), {
    jsonDocumentUrl: 'docs-json',
    swaggerOptions: { persistAuthorization: true },
  });
}