import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ApiKeyGuard } from './common/api-key.guard.js';
import { LoggingInterceptor } from './common/logging.interceptor.js';
import { RequestIdMiddleware } from './common/request-id.middleware.js';
import { RolesGuard } from './common/roles.guard.js';
import { TimeoutInterceptor } from './common/timeout.interceptor.js';
import { DemoModule } from './demo/demo.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { OrdersModule } from './orders/orders.module.js';

// Fail at startup, not on the first request, if the key is missing.
function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  if (typeof config.API_KEY !== 'string' || config.API_KEY === '') {
    throw new Error('API_KEY is not set. Copy .env.example to .env and give it a value.');
  }
  return config;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    OrdersModule,
    DishesModule,
    DemoModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Guards run in the order they are registered: key first, then role.
    { provide: APP_GUARD, useClass: ApiKeyGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    // Interceptors: the first one registered is the outermost, so Logging wraps Timeout.
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Every route, every method. "{*path}" is the Express 5 spelling of "anything".
    consumer.apply(RequestIdMiddleware).forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}
