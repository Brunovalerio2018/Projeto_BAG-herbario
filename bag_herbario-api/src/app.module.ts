import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';

import { CorsMiddleware } from './middleware/cors.middleware';
import { LogMiddleware } from './middleware/log.middleware';
import { DatabaseModule } from './db/db.models';
import { UsuariosModule } from './usuarios/usuarios.module';
import { TaxonomiesModule } from './modules/taxonomies/taxonomies.module';
import { CollectionsModule } from './modules/collections/collections.module';
import { AccessionsModule } from './modules/accessions/accessions.module';
import { CollectsModule } from './modules/collects/collects.module';
import { ResearchersModule } from './modules/researchers/researchers.module';
import { PhotosModule } from './modules/photos/photos.module';
import { DocumentTemplatesModule } from './modules/document-templates/document-templates.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

@Module({
  imports: [
    DatabaseModule,
    UsuariosModule,
    AuthModule,
    TaxonomiesModule,
    CollectionsModule,
    AccessionsModule,
    CollectsModule,
    ResearchersModule,
    PhotosModule,
    DocumentTemplatesModule,
    DashboardModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorsMiddleware, LogMiddleware).forRoutes('*');
  }
}