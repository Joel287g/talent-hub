//? Imports de codigo
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

//? Imports de usuario
import { JobOffers, JobOffersSchema } from '@jobs/infrastructure/persistence/schemas';

//TODO: Repositorio (JOB_OFFERS_REPOSITORY), casos de uso y controlador de ofertas
@Module({
  imports: [MongooseModule.forFeature([{ name: JobOffers.name, schema: JobOffersSchema }])],
})
export class JobsModule {}
