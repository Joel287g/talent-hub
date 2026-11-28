//? Imports de codigo
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

//? Imports de usuario
import { PaginationDto } from '@common/application/dtos';
import { PaginatedType } from '@common/domain/interfaces';
import { GetUser } from '@common/infrastructure/decorators';

import { UserEntity } from '@users/domain/entities';

import {
  CreateJobTemplateDto,
  CreateJobTemplateFromOfferDto,
  UpdateJobTemplateDto,
} from '@job-templates/application/dtos';
import {
  CreateJobTemplateFromOfferService,
  CreateJobTemplateService,
  DeleteJobTemplateService,
  UpdateJobTemplateService,
} from '@job-templates/application/services';
import {
  FindJobTemplateUseCase,
  FindMyJobTemplatesUseCase,
} from '@job-templates/application/use-cases';
import { JobTemplateMapper, JobTemplateResponse } from '@job-templates/infrastructure/persistence';

const ID_PARAM = { name: 'id', description: 'Id de la plantilla' };

//* Todas las rutas trabajan con las plantillas del perfil activo: las de otros perfiles responden 404
@ApiTags('Job Templates')
@Controller('job-templates')
export class JobTemplatesController {
  constructor(
    private readonly createJobTemplateService: CreateJobTemplateService,
    private readonly createJobTemplateFromOfferService: CreateJobTemplateFromOfferService,
    private readonly updateJobTemplateService: UpdateJobTemplateService,
    private readonly deleteJobTemplateService: DeleteJobTemplateService,
    private readonly findJobTemplateUseCase: FindJobTemplateUseCase,
    private readonly findMyJobTemplatesUseCase: FindMyJobTemplatesUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crea una plantilla de oferta para el perfil activo' })
  @ApiBody({ type: CreateJobTemplateDto })
  public async create(
    @GetUser() user: UserEntity,
    @Body() createJobTemplateDto: CreateJobTemplateDto,
  ): Promise<JobTemplateResponse> {
    const JOB_TEMPLATE = await this.createJobTemplateService.execute(user, createJobTemplateDto);
    return JobTemplateMapper.toResponse(JOB_TEMPLATE);
  }

  //* Copia una oferta propia del perfil activo (sin fechas), aunque esté caducada o cancelada
  @Post('from-offer/:offerId')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Guarda una oferta propia como plantilla' })
  @ApiParam({ name: 'offerId', description: 'Id de la oferta de origen' })
  @ApiBody({ type: CreateJobTemplateFromOfferDto })
  public async createFromOffer(
    @GetUser() user: UserEntity,
    @Param('offerId') offerId: string,
    @Body() createJobTemplateFromOfferDto: CreateJobTemplateFromOfferDto,
  ): Promise<JobTemplateResponse> {
    const JOB_TEMPLATE = await this.createJobTemplateFromOfferService.execute(
      user,
      offerId,
      createJobTemplateFromOfferDto,
    );
    return JobTemplateMapper.toResponse(JOB_TEMPLATE);
  }

  @Get()
  @ApiOperation({ summary: 'Plantillas del perfil activo, de la última editada a la más antigua' })
  public async findMine(
    @GetUser() user: UserEntity,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedType<JobTemplateResponse>> {
    const PAGE = await this.findMyJobTemplatesUseCase.execute(user, paginationDto);
    return JobTemplateMapper.toPaginatedResponse(PAGE);
  }

  //* Para precargar el formulario de `POST /job-offers`
  @Get(':id')
  @ApiOperation({ summary: 'Detalle de una plantilla del perfil activo' })
  @ApiParam(ID_PARAM)
  public async findOne(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
  ): Promise<JobTemplateResponse> {
    const JOB_TEMPLATE = await this.findJobTemplateUseCase.execute(user, id);
    return JobTemplateMapper.toResponse(JOB_TEMPLATE);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edita una plantilla del perfil activo (edición parcial)' })
  @ApiParam(ID_PARAM)
  @ApiBody({ type: UpdateJobTemplateDto })
  public async update(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
    @Body() updateJobTemplateDto: UpdateJobTemplateDto,
  ): Promise<JobTemplateResponse> {
    const JOB_TEMPLATE = await this.updateJobTemplateService.execute(
      user,
      id,
      updateJobTemplateDto,
    );
    return JobTemplateMapper.toResponse(JOB_TEMPLATE);
  }

  //* Borrado físico: las ofertas creadas a partir de ella no se ven afectadas
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Borra una plantilla del perfil activo' })
  @ApiParam(ID_PARAM)
  public async delete(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
  ): Promise<JobTemplateResponse> {
    const JOB_TEMPLATE = await this.deleteJobTemplateService.execute(user, id);
    return JobTemplateMapper.toResponse(JOB_TEMPLATE);
  }
}
