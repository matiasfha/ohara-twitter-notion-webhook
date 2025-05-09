# 🐦 Twitter Webhook → 🧠 Notion Integration (NestJS)

This NestJS app listens to Twitter webhook events and stores filtered tweets into a Notion database.

---

## 🚀 Features

- ✅ CRC Challenge verification (required by Twitter)
- ✅ Webhook endpoint with Bearer Token validation
- ✅ Filters out retweets
- ✅ Filters tweets by keyword and (optional) allowed usernames
- ✅ Stores tweet info into a Notion database
- ✅ Modular NestJS structure with DTOs
- ✅ Jest unit tests

---

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
git clone <repo-url>
cd twitter-to-notion
npm install



## Env file example


```bash

# Twitter Account Activity App credentials
TWITTER_CONSUMER_SECRET=your_consumer_secret

# Bearer token for securing your POST /webhook/twitter endpoint
WEBHOOK_SECRET=mysecrettoken

# Notion Integration
NOTION_API_KEY=your_notion_api_key
NOTION_DATABASE_ID=your_database_id

# Filter keywords (comma-separated)
KEYWORDS=nestjs,webhook,ohara

# (Optional) Restrict tweets to only certain usernames
ALLOWED_USERS=matiasfha,johndoe
```


## Test


To test, first, run the app

```bash
npm run dev
```

then run the testts

```bash
npm run test
```

Also, you can use curl to test

```bash
curl -X POST http://localhost:3000/webhook/twitter \
-H "Authorization: Bearer mysecrettoken" \
-H "Content-Type: application/json" \
-d @sample-tweet-event.json

```


The file `sample-tweet-event.json` looks like this


```bash
{
  "tweet_create_events": [
    {
      "text": "NestJS makes life easier! #nestjs",
      "user": { "screen_name": "john_doe" },
      "id_str": "123456789",
      "created_at": "2025-05-08T15:00:00Z"
    }
  ]
}


```

Another option is to use `ngrok` to expose the local server


```bash
npm install -g ngro
```

Then run the app locally and start ngrok

```bash
ngrok http 3000
```

That will get you an url like `https://1234-5678.ngrok.io` You can use this url to register as the webhook (`/webhook/twitter`) in your Twitter Developer App webhok settings.

Finally, once your twitter webhook is configured
1. Tweet from an allowed account
2. Check if:
    - The event hits your webhook
    - The tweet appears in your Notion database


