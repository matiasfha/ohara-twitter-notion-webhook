// src/twitter/twitter.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TwitterService } from './twitter.service';
import { NotionService } from '../notion/notion.service';
import { TwitterEventDto } from './dto/twitter-event.dto';

describe('TwitterService', () => {
  let service: TwitterService;

  const mockNotionService = {
    saveTweet: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TwitterService,
        { provide: NotionService, useValue: mockNotionService },
      ],
    }).compile();

    service = module.get<TwitterService>(TwitterService);

    // Clear mocks before each test
    jest.clearAllMocks();
  });

  it('should ignore retweets', async () => {
    const mockEvent: { tweet_create_events: TwitterEventDto[] } = {
      tweet_create_events: [
        {
          text: 'RT This is a retweet',
          user: { screen_name: 'test_user' },
          id_str: '111',
          created_at: new Date().toISOString(),
          retweeted_status: {},
        },
      ],
    };

    await service.processEvent(mockEvent);
    expect(mockNotionService.saveTweet).not.toHaveBeenCalled();
  });

  it('should process tweet with keyword', async () => {
    process.env.KEYWORDS= 'nestjs';
    process.env.ALLOWED_USERS = 'devuser';

    const mockEvent: { tweet_create_events: TwitterEventDto[] } = {
      tweet_create_events: [
        {
          text: 'NestJS makes life easier!',
          user: { screen_name: 'devuser' },
          id_str: '222',
          created_at: new Date().toISOString(),
        },
      ],
    };

    await service.processEvent(mockEvent);

    expect(mockNotionService.saveTweet).toHaveBeenCalledWith(
      expect.objectContaining({
        username: 'devuser',
        url: expect.any(String) as unknown,
        text: expect.stringContaining('NestJS') as unknown,
      }),
    );
  });

  it('should skip tweet without matching keyword', async () => {
    process.env.KEYWORDS = 'typescript';

    const mockEvent: { tweet_create_events: TwitterEventDto[] } = {
      tweet_create_events: [
        {
          text: 'Just another tweet',
          user: { screen_name: 'someone' },
          id_str: '333',
          created_at: new Date().toISOString(),
        },
      ],
    };

    await service.processEvent(mockEvent);
    expect(mockNotionService.saveTweet).not.toHaveBeenCalled();
  });

  it('should respect allowed usernames if defined', async () => {
    process.env.KEYWORDS = 'nestjs';
    process.env.ALLOWED_USERS = 'approved_user';

    const mockEvent: { tweet_create_events: TwitterEventDto[] } = {
      tweet_create_events: [
        {
          text: 'NestJS is great!',
          user: { screen_name: 'not_approved' },
          id_str: '444',
          created_at: new Date().toISOString(),
        },
      ],
    };

    await service.processEvent(mockEvent);
    expect(mockNotionService.saveTweet).not.toHaveBeenCalled();
  });
});
