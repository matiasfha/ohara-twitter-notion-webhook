import { Module } from '@nestjs/common';
import { TwitterController } from './twitter/twitter.controller';
import { TwitterService } from './twitter/twitter.service';
import { NotionService } from './notion/notion.service';

@Module({
  imports: [],
  controllers: [TwitterController],
  providers: [TwitterService, NotionService],
})
export class AppModule {}
