import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  getHealth() {
    return {
      status: 'ok',
      message: 'Application is running',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
