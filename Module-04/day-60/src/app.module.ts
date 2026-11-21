import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ApiKeyGuard } from './common/api-key.guard.js';
import { RequestIdMiddleware } from './common/request-id.middleware.js';
import { RolesGuard } from './common/roles.guard.js';
import { TimeoutInterceptor } from './common/timeout.interceptor.js';
import { DemoModule } from './demo/demo.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { buildLoggerParams, isLogLevel, LOG_LEVELS } from './logger.config.js';
import { OrdersModule } from './orders/orders.module.js';

// Fail at startup, not on the first request, if the configuration is unusable.
function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  if (typeof config.API_KEY !== 'string' || config.API_KEY === '') {
    throw new Error('API_KEY is not set. Copy .env.example to .env and give it a value.');
  }
  if (config.LOG_LEVEL !== undefined && !isLogLevel(config.LOG_LEVEL)) {
    throw new Error(`LOG_LEVEL must be one of: ${LOG_LEVELS.join(', ')}`);
  }
  return config;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Replaces Nest's default logger. Level comes from LOG_LEVEL; pretty only if NODE_ENV=development.
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const level = config.get<string>('LOG_LEVEL');
        return buildLoggerParams(isLogLevel(level) ? level : 'info', config.get<string>('NODE_ENV'));
      },
    }),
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
    // The Day 59 LoggingInterceptor is gone: pino-http now writes the one access line per
    // request (including 401/403/404 that never reach an interceptor).
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Every route, every method. "{*path}" is the Express 5 spelling of "anything".
    consumer.apply(RequestIdMiddleware).forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}