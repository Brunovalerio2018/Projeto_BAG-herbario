import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';

import { CorsMiddleware } from './middleware/cors.middleware';
import { LogMiddleware } from './middleware/log.middleware';
import { DatabaseModule } from './db/db.models';
import { UsuariosModule } from './usuarios/usuarios.modele';

@Module({
  imports: [DatabaseModule, UsuariosModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorsMiddleware, LogMiddleware).forRoutes('*');
  }
}
