//? Imports de codigo
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

//? Imports de usuario
import { PaginationDto } from '@common/application/dtos';
import { PaginatedType } from '@common/domain/interfaces';
import { GetUser } from '@common/infrastructure/decorators';

import { UserEntity } from '@users/domain/entities';

import { CreateJobOfferDto, FindPublicJobOffersDto } from '@jobs/application/dtos';
import {
  CancelJobOfferUseCase,
  CreateJobOfferUseCase,
  FindJobOfferUseCase,
  FindMyJobOffersUseCase,
  FindPublicJobOffersUseCase,
  RenewJobOfferUseCase,
} from '@jobs/application/use-cases';
import { JobOfferMapper, JobOfferResponse } from '@jobs/infrastructure/persistence';

const ID_PARAM = { name: 'id', description: 'Id de la oferta' };

//! Sin endpoint de edición: las ofertas son inmutables (para cambiar algo, se elimina y se crea otra)
@ApiTags('Job Offers')
@Controller('job-offers')
export class JobOffersController {
  constructor(
    private readonly createJobOfferUseCase: CreateJobOfferUseCase,
    private readonly findJobOfferUseCase: FindJobOfferUseCase,
    private readonly findPublicJobOffersUseCase: FindPublicJobOffersUseCase,
    private readonly findMyJobOffersUseCase: FindMyJobOffersUseCase,
    private readonly renewJobOfferUseCase: RenewJobOfferUseCase,
    private readonly cancelJobOfferUseCase: CancelJobOfferUseCase,
  ) {}

  //* Se publica al crearla, con el perfil activo del usuario como publicador
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Publica una oferta de empleo con el perfil activo' })
  @ApiBody({ type: CreateJobOfferDto })
  public async create(
    @GetUser() user: UserEntity,
    @Body() createJobOfferDto: CreateJobOfferDto,
  ): Promise<JobOfferResponse> {
    const JOB_OFFER = await this.createJobOfferUseCase.execute(user, createJobOfferDto);
    return JobOfferMapper.toResponse(JOB_OFFER);
  }

  @Get()
  @ApiOperation({ summary: 'Listado público: ofertas publicadas que aún no han caducado' })
  public async findPublic(
    @Query() findPublicJobOffersDto: FindPublicJobOffersDto,
  ): Promise<PaginatedType<JobOfferResponse>> {
    const PAGE = await this.findPublicJobOffersUseCase.execute(findPublicJobOffersDto);
    return JobOfferMapper.toPaginatedResponse(PAGE);
  }

  //! Antes de `:id`: si no, Nest trataría `me` como un id
  @Get('me')
  @ApiOperation({ summary: 'Ofertas del usuario autenticado, incluidas caducadas y canceladas' })
  public async findMine(
    @GetUser() user: UserEntity,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedType<JobOfferResponse>> {
    const PAGE = await this.findMyJobOffersUseCase.execute(user, paginationDto);
    return JobOfferMapper.toPaginatedResponse(PAGE);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de una oferta pública o propia' })
  @ApiParam(ID_PARAM)
  public async findOne(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
  ): Promise<JobOfferResponse> {
    const JOB_OFFER = await this.findJobOfferUseCase.execute(user, id);
    return JobOfferMapper.toResponse(JOB_OFFER);
  }

  //* Vuelve a dar los días de publicación: conserva la oferta y sus postulaciones
  @Post(':id/renew')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renueva la publicación de una oferta propia' })
  @ApiParam(ID_PARAM)
  public async renew(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
  ): Promise<JobOfferResponse> {
    const JOB_OFFER = await this.renewJobOfferUseCase.execute(user, id);
    return JobOfferMapper.toResponse(JOB_OFFER);
  }

  //* Borrado lógico: pasa a CANCELLED y se conserva para quienes ya se postularon
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Elimina (cancela) una oferta propia' })
  @ApiParam(ID_PARAM)
  public async cancel(
    @GetUser() user: UserEntity,
    @Param('id') id: string,
  ): Promise<JobOfferResponse> {
    const JOB_OFFER = await this.cancelJobOfferUseCase.execute(user, id);
    return JobOfferMapper.toResponse(JOB_OFFER);
  }
}
