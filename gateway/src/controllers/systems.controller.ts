import { Controller, Get, Post, Put, Delete, Body, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';

@Controller('systems')
export class SystemsController {
  constructor(@Inject('NATS_SERVICE') private readonly client: ClientProxy) {}

  @Post()
  create(@Body() createSystemDto: any) {
    return this.client.send(NATS_PATTERNS.SYSTEM_CREATE, createSystemDto);
  }

  @Get()
  findAll() {
    return this.client.send(NATS_PATTERNS.SYSTEM_FIND_ALL, {});
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.SYSTEM_FIND_ONE, { id: +id });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateSystemDto: any) {
    return this.client.send(NATS_PATTERNS.SYSTEM_UPDATE, { id: +id, ...updateSystemDto });
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.SYSTEM_DELETE, { id: +id });
  }
}
