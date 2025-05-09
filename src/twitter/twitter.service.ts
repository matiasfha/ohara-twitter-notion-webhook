// src/twitter/twitter.service.ts
import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { NotionService } from '../notion/notion.service';
import { TwitterEventDto } from './dto/twitter-event.dto';
import { SaveTweetDto } from '../notion/dto/save-tweet.dto';

@Injectable()
export class TwitterService {
  constructor(private readonly notionService: NotionService) {}

  getCrcResponse(crcToken: string): object {
    const secret = process.env.TWITTER_CONSUMER_SECRET || '';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(crcToken)
      .digest('base64');

    return {
      response_token: `sha256=${hash}`,
    };
  }

  async processEvent(body: { tweet_create_events?: TwitterEventDto[] }) {
    const tweetEvents = body.tweet_create_events;
    if (!tweetEvents) return;

    for (const event of tweetEvents) {
      try {
        const isRetweet = !!event.retweeted_status;
        const text = event.text;
        const keywords = (process.env.KEYWORDS || '').split(',');
        const allowedUsers = (process.env.ALLOWED_USERS || '')
          .split(',')
          .map((u) => u.trim());

        const hasKeyword = keywords.some((kw) =>
          text.toLowerCase().includes(kw.toLowerCase()),
        );

        const isAllowedUser =
          !allowedUsers.length || allowedUsers.includes(event.user.screen_name);

        if (!isRetweet && hasKeyword && isAllowedUser) {
          const tweetData: SaveTweetDto = {
            text,
            username: event.user.screen_name,
            url: `https://twitter.com/${event.user.screen_name}/status/${event.id_str}`,
            timestamp: event.created_at,
          };

          await this.notionService.saveTweet(tweetData);
        }
      } catch (err) {
        console.error(`Failed to process tweet: ${event.id_str}`, err);
      }
    }
  }
}
