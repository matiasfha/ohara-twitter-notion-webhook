// src/notion/notion.service.ts
import { Injectable } from '@nestjs/common';
import { Client } from '@notionhq/client';
import { SaveTweetDto } from './dto/save-tweet.dto';

@Injectable()
export class NotionService {
  private notion = new Client({ auth: process.env.NOTION_API_KEY });
  private databaseId = process.env.NOTION_DATABASE_ID || '';

  async saveTweet(tweet: SaveTweetDto) {
    try {
      await this.notion.pages.create({
        parent: { database_id: this.databaseId },
        properties: {
          Name: {
            title: [{ text: { content: tweet.text.slice(0, 100) } }],
          },
          Username: {
            rich_text: [{ text: { content: tweet.username } }],
          },
          URL: {
            url: tweet.url,
          },
          Timestamp: {
            date: { start: new Date(tweet.timestamp).toISOString() },
          },
        },
      });
    } catch (err) {
      console.error('Notion API error:', err);
    }
  }
}
