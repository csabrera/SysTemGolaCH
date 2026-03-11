import { Controller, Get, Request } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getSystemUsers(@Request() req: any) {
    return this.usersService.getSystemUsers(req.user);
  }

  @Get('me')
  getProfile(@Request() req: any) {
    return this.usersService.getProfile(req.user);
  }
}
