import {
  Controller,
  Post,
  Req,
  Res,
  Get,
  Query,
  Headers,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { TwitterService } from './twitter.service';
import { Request, Response } from 'express';
import { TwitterEventDto } from './dto/twitter-event.dto';

@Controller('webhook/twitter')
export class TwitterController {
  constructor(private readonly twitterService: TwitterService) {}

  @Get()
  handleCRC(@Query('crc_token') crcToken: string, @Res() res: Response) {
    const responseToken = this.twitterService.getCrcResponse(crcToken);
    res.status(200).send(responseToken);
  }

  @Post()
  async handleEvent(
    @Req() req: Request,
    @Res() res: Response,
    @Headers('authorization') authHeader: string,
  ) {
    const expected = `Bearer ${process.env.WEBHOOK_SECRET}`;
    if (authHeader !== expected) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    await this.twitterService.processEvent(
      req.body as { tweet_create_events?: TwitterEventDto[] },
    );
    res.sendStatus(200);
  }
}
