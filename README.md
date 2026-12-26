# Hireloud

**Find a job by talking about your work.**

A job app you talk to. Live at https://hireloud.vercel.app

Career apps ask for a lot before they give anything: a long form, or a 30-minute call with an AI, and only then a job. Many people leave before that. Hireloud turns it around.

1. **Your work.** Tap one button and say what you've done, in any of 11 languages. No form, no sign-up.
2. **Your jobs.** See real open jobs that fit, each showing what the advert asks for next to what you've already done.
   One question appears between the jobs. Answer it out loud, and it counts for every other job on your list too.
3. **Get ready.** Get your "tell me about yourself" and the questions they'll probably ask, built only from your own words. Then apply on the employer's own page.

Built for the Sarvam Year-End Hackathon, December 2026. Open Initiative track.

## The problem

- Reviews of AI career agents describe long first calls that lead to no offers, matches in the wrong field or country, and old listings.
- Reviews of large job sites describe irrelevant jobs and silence after applying.

So here: one sentence brings you to jobs, every job is read from the employer's own page, its age is shown, and each match shows its proof.

## What each Sarvam model does

| Model | Job |
| --- | --- |
| Saaras v4 | Writes down what people say while they are still talking |
| Sarvam 105B | Works out which jobs to look for, puts adverts into plain words, asks the next question, writes the introduction |
| Sarvam Prism | Ranks the shortlist, decides what each answer proves, checks one answer against every other job, and checks the introduction for anything that wasn't said |
| Bulbul v4 Flash | Asks the question out loud |
| Mayura | Backup wording in the person's language |

## Keeping it honest

- "Roles you could go for" suggests job titles from nearby fields. A role shows only if Sarvam Prism agrees, job by job, that the person could move into it and that it really is that kind of work. If nothing passes, nothing is suggested.
- Yellow only ever covers words the person really said. No matching words means no tick.
- When someone says "we did it", it asks which part was theirs before counting it.
- Requirements that can't be found word for word in the advert are dropped.
- Adverts are read again when a job is opened. If the employer has taken it down, the app says so.
- "I haven't done this" is always an answer.
- No sign-up. The app stores no recordings. Answers stay in the browser.

## Where the jobs come from

The public job boards of 54 employers hiring in India (Greenhouse, Lever, Ashby, SmartRecruiters and Workable). Nothing is scraped, and applying always happens on the employer's page.

**Limits:** these are mostly technology companies, including their sales, support, finance and operations teams. Small shops and government jobs aren't covered yet. A job being open doesn't promise a reply.

## Run it

```
cp .env.example .env    # add your Sarvam API key
npm run dev             # http://localhost:3000
npm test
```

On Vercel, set `SARVAM_API_KEY` in the project settings. There is nothing to build.

## What existed before the hackathon

The builder also makes Rolewise, an interview preparation app. The list of employer job boards comes from there. The code, design and idea here were made during the hackathon.

Its screens were planned after studying job apps on Mobbin and the App Store: logo-first rows from LinkedIn and Glassdoor, a question inside the feed from Glassdoor, saved and applied tracking from Jobright, and proof for each requirement from Juicebox, a tool for recruiters.

Employer names and icons belong to those employers and only show whose job it is. Hireloud isn't connected to them.

Fonts: Hanken Grotesk, Newsreader and Anek, all under the SIL Open Font License. Sans is Hireloud talking; serif on yellow is always the person's own words.

Photos on the home page are AI-generated. The matches shown there are real results from sample answers.
