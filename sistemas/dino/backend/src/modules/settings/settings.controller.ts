import { Controller, Get, Put, Body, Request } from '@nestjs/common';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Put()
  updateSettings(@Body() data: any, @Request() req: any) {
    return this.settingsService.updateSettings(data, req.user);
  }
}
