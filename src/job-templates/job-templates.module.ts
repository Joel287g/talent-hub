//? Imports de codigo
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

//? Imports de usuario
import { JobsModule } from '@jobs/jobs.module';

import { JOB_TEMPLATES_REPOSITORY } from '@job-templates/domain/repositories';

import {
  JobTemplates,
  JobTemplatesSchema,
} from '@job-templates/infrastructure/persistence/schemas';
import { MongoDBJobTemplatesRepository } from '@job-templates/infrastructure/persistence';
import { JobTemplatesController } from '@job-templates/infrastructure/controllers';

import * as jobTemplatesUseCases from '@job-templates/application/use-cases';
import * as jobTemplatesServices from '@job-templates/application/services';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: JobTemplates.name, schema: JobTemplatesSchema }]),

    //? JobsModule exporta JOB_OFFERS_REPOSITORY (guardar una oferta como plantilla; solo lectura)
    JobsModule,
  ],
  controllers: [JobTemplatesController],
  providers: [
    //? Use cases
    ...Object.values(jobTemplatesUseCases),

    //? Services
    ...Object.values(jobTemplatesServices),

    {
      provide: JOB_TEMPLATES_REPOSITORY,
      useClass: MongoDBJobTemplatesRepository,
    },
  ],
})
export class JobTemplatesModule {}
