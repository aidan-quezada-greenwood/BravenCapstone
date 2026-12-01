# LEAD Connect

An independent student capstone concept (Braven × The CAFE Group) showing how the LEAD community could stay connected after the internship:

1. **Marketing internship & outreach** (`/campaign`): the proposed intern's sample work.
2. **Networking hub** (`/connect`): fictional alumni, participants, and approved volunteers.
3. **The Field Guide** (`/field-guide`): a curated issue every three weeks.

`/summary` shows all three stages together. `/studio` is the staff newsletter studio:
Discover → Save to collection → Review → Add to issue → Preview as member.

All people are fictional, social posts are samples, and the internship is proposed.
Demo state (connections, messages, RSVPs, collections, drafts) is saved in the presenter's browser.
Reset it from **Staff studio → Rehearsal tools**.

## Run locally

```bash
npm install
npm run dev
```

Live search needs a free [Tavily](https://tavily.com) API key. For local use, put it in `.env.local`:

```
TAVILY_API_KEY=tvly-...
```

## Deploy (Vercel, free Hobby plan)

1. Import this GitHub repository in Vercel. The framework preset is Vite (see `vercel.json`).
2. In Project → Settings → Environment Variables, add `TAVILY_API_KEY` for Production and Preview.
3. Deploy. `/api/search` runs as a serverless function, so the key never reaches the browser.
