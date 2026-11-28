//? Imports de codigo
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

//? Imports de usuario
import { JobOffers, JobOffersSchema } from '@jobs/infrastructure/persistence/schemas';

//TODO: Registrar el repositorio (JOB_OFFERS_REPOSITORY), los casos de uso de `@jobs/application/use-cases`
//TODO: y el controlador. Los casos de uso no se registran hasta que exista el adaptador de Mongo que inyectan
@Module({
  imports: [MongooseModule.forFeature([{ name: JobOffers.name, schema: JobOffersSchema }])],
})
export class JobsModule {}
