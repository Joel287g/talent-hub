//? Imports de codigo
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

//? Imports de usuario
import { JOB_OFFERS_REPOSITORY } from '@jobs/domain/repositories';

import { JobOffers, JobOffersSchema } from '@jobs/infrastructure/persistence/schemas';
import { MongoDBJobOffersRepository } from '@jobs/infrastructure/persistence';
import { JobOffersController } from '@jobs/infrastructure/controllers';

import * as jobsUseCases from '@jobs/application/use-cases';

@Module({
  imports: [MongooseModule.forFeature([{ name: JobOffers.name, schema: JobOffersSchema }])],
  controllers: [JobOffersController],
  providers: [
    //? Use cases
    ...Object.values(jobsUseCases),

    {
      provide: JOB_OFFERS_REPOSITORY,
      useClass: MongoDBJobOffersRepository,
    },
  ],
  //* Para JobTemplatesModule (guardar una oferta como plantilla): solo lee ofertas
  exports: [JOB_OFFERS_REPOSITORY],
})
export class JobsModule {}
