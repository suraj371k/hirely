import { Global, Module } from '@nestjs/common';
import { CloudinaryProvider } from './cloudinary.config.js';

@Global()
@Module({
  providers: [CloudinaryProvider],
  exports: [CloudinaryProvider],
})
export class CloudinaryModule {}
