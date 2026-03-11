import { Controller, Get, Post, Put, Delete, Body, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NATS_PATTERNS } from '@systemgolach/shared';

@Controller('users')
export class UsersController {
  constructor(@Inject('NATS_SERVICE') private readonly client: ClientProxy) {}

  @Post()
  create(@Body() createUserDto: any) {
    return this.client.send(NATS_PATTERNS.USER_CREATE, createUserDto);
  }

  @Get()
  findAll() {
    return this.client.send(NATS_PATTERNS.USER_FIND_ALL, {});
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.USER_FIND_ONE, { id: +id });
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: any) {
    return this.client.send(NATS_PATTERNS.USER_UPDATE, { id: +id, ...updateUserDto });
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.USER_DELETE, { id: +id });
  }

  @Post(':id/complete-profile')
  completeProfile(@Param('id') id: string, @Body() profileDto: any) {
    return this.client.send(NATS_PATTERNS.USER_COMPLETE_PROFILE, { userId: +id, ...profileDto });
  }

  @Post(':id/assign-role')
  assignRole(@Param('id') id: string, @Body() body: any) {
    return this.client.send(NATS_PATTERNS.USER_ASSIGN_ROLE, { userId: +id, ...body });
  }

  @Post(':id/assign-system')
  assignSystem(@Param('id') id: string, @Body() body: any) {
    return this.client.send(NATS_PATTERNS.USER_ASSIGN_SYSTEM, { userId: +id, ...body });
  }

  @Post(':id/reset-password')
  resetPassword(@Param('id') id: string) {
    return this.client.send(NATS_PATTERNS.USER_RESET_PASSWORD, { userId: +id });
  }

  @Put(':id/theme')
  updateTheme(@Param('id') id: string, @Body() body: { theme: string }) {
    return this.client.send(NATS_PATTERNS.USER_UPDATE_THEME, { userId: +id, theme: body.theme });
  }
}
