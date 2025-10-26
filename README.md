# Instagram Video Automator

Web UI to upload a video and publish it to Instagram using the Instagram Graph API.

## Environment Variables
Create `.env.local` with:

```
INSTAGRAM_USER_ID=your_ig_user_id
INSTAGRAM_ACCESS_TOKEN=your_long_lived_token
```

## Develop

```
npm install
npm run dev
```

## Build

```
npm run build && npm start
```

## Deploy (Vercel)

```
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-662c7d17
```
