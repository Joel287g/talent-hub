//? Imports de codigo
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

//? Imports de usuario
import {
  JobTemplates,
  JobTemplatesSchema,
} from '@job-templates/infrastructure/persistence/schemas';

//TODO: Repositorio, casos de uso y controlador. Importará `JobsModule` (puerto `JOB_OFFERS_REPOSITORY`) para guardar una oferta como plantilla
@Module({
  imports: [MongooseModule.forFeature([{ name: JobTemplates.name, schema: JobTemplatesSchema }])],
  controllers: [],
  providers: [],
})
export class JobTemplatesModule {}
