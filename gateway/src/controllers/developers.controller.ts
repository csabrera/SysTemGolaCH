import { Controller, Get, Post, Put, Delete, Body, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';

@Controller('developers')
export class DevelopersController {
  constructor(@Inject('NATS_SERVICE') private readonly client: ClientProxy) {}

  @Post()
  create(@Body() createDeveloperDto: any) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_CREATE, createDeveloperDto);
  }

  @Get()
  findAll() {
    return this.client.send(NATS_PATTERNS.DEVELOPER_FIND_ALL, {});
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_FIND_ONE, { id: +id });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateDeveloperDto: any) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_UPDATE, { id: +id, ...updateDeveloperDto });
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_DELETE, { id: +id });
  }

  @Post(':id/assign-system')
  assignSystem(@Param('id') id: string, @Body() body: any) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_ASSIGN_SYSTEM, { developerId: +id, ...body });
  }

  @Post(':id/unassign-system')
  unassignSystem(@Param('id') id: string, @Body() body: any) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_UNASSIGN_SYSTEM, { developerId: +id, ...body });
  }

  @Get('by-system/:systemId')
  findBySystem(@Param('systemId') systemId: string) {
    return this.client.send(NATS_PATTERNS.DEVELOPER_FIND_BY_SYSTEM, { systemId: +systemId });
  }
}
