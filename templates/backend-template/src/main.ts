import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const slug = process.env.SYSTEM_SLUG || 'sistema';
  app.setGlobalPrefix(`api/s/${slug}`);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 6001;
  await app.listen(port);
  console.log(`Backend sistema "${slug}" corriendo en puerto ${port}`);
}
bootstrap();
