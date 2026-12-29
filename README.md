# Hireloud

**Find a job by talking about your work.**

A job app you talk to. Live at https://hireloud.vercel.app

[![Hireloud demo: a call with the voice agent](public/img/demo.webp)](https://hireloud.vercel.app/#demo)

[Watch the demo](https://hireloud.vercel.app/#demo) (1 minute 18 seconds). It shows talking, the jobs that fit, adding a resume, interview practice and Easy apply, in the real app with real Sarvam replies, edited for length. The call is from 26 December, with a Sarvam voice as the caller. The person's details are samples, and no application was sent.

Job sites make people search, filter and fill in forms, again on every site. Hireloud asks instead: a short talk about your work, then the open jobs that fit it, with the reason next to each one.

1. **Your work.** Tap one button and a voice agent talks with you, in any of 11 languages. Its questions fit the work you name: a waiter is asked about orders and tables, not about "tools". Or add a resume as a PDF, a Word file or a photo. If you get stuck, it reads out three easy answers to pick from. No form, no sign-up.
2. **Your jobs.** It stays on the call: tells you what it found, answers questions from the adverts, and looks again if you ask for another place or another kind of work. The list always looks near you and at work from home too. A ring shows how much of each job you've already done, and three quick questions with answers to tap raise it for every job at once.
3. **Practise.** Get your "tell me about yourself", and the questions they'll likely ask. Each has a hint. Answer it yourself first, then see a full answer built only from what you said. Where you haven't told it enough, it says so. Or do a practice interview: five questions one after another, new ones each round, each about a real moment in that job. Say "I don't know", or stay quiet, and it shows what to say with an example, then lets you try again or take another question.
4. **Apply.** Hireloud reads the employer's own form (Greenhouse makes its questions public), writes every answer it can from what you said, and asks for the rest one at a time, by voice if you like. On Easy apply jobs (Greenhouse, Lever and Workable) the employer's own form opens inside Hireloud, with your answers beside it to copy, so you send it without leaving. SmartRecruiters and Ashby don't allow that, so theirs open next to Hireloud. A separate button goes straight to the company's site. That last tap stays yours: job sites only let an app send applications when the employer has given it a key.

Built for the Sarvam Year-End Hackathon, December 2026. Open Initiative track.

## The problem

- Reviews of AI career agents describe long first calls that lead to no offers, matches in the wrong field or country, and old listings.
- Reviews of large job sites describe irrelevant jobs and silence after applying.

So here: one short talk brings you to jobs, every job is read from the employer's own page, its age is shown, and each match shows its proof.

## What each Sarvam model does

| Model | Job |
| --- | --- |
| Saaras v4 | Writes down what people say while they are still talking, and notices when they change language, so the reply comes in the language they spoke |
| Sarvam 105B | Runs the call: understands each answer, notes the details, and replies to any question directly in the person's language. Also works out which jobs to look for, puts adverts into plain words and writes the introduction |
| Sarvam Prism | Checks every detail the agent notes against what was said, notices when someone asks or skips something. Ranks the shortlist, decides what each answer proves, checks one answer against every other job, and checks the introduction for anything that wasn't said |
| Bulbul v4 Flash | The agent's voice |
| Sarvam Vision (Document AI) | Reads a resume from a PDF, a Word file or a phone photo, so people don't have to type it in |
| Mayura | Puts job results into everyday spoken language, and notes into English so jobs can be matched |

## Fast enough to feel like a call

- The reply is requested as soon as someone pauses. If they go on talking, it is dropped and asked for again.
- Their voice goes straight to the reply, so hearing and answering take one trip to the server.
- Sarvam 105B's answer is read while it is still being written. Each sentence is checked and sent to Bulbul the moment it is complete.
- Bulbul's voice is streamed, so a sentence starts playing before all of it has been made.
- The questions it always asks are written in all 11 languages beforehand, and their sound is kept after the first time.
- The job search starts during the last two questions, which don't change it.

Measured on the live server on 26 December 2026, with one spoken question in each language: from the recording arriving to the first sound going back took 0.54 to 0.64 seconds in 10 languages, and 1.4 seconds in Kannada. The pause that shows someone has finished, and the phone's own connection, come on top.

You can cut in while it talks. It stops, listens from your first word, and answers that. If the sound was only a cough, it picks up from the same sentence.

One reply can hold several languages. Ask for "good morning in all your languages", and each one is spoken in its own voice.

## Keeping it honest

- The agent keeps a detail only when two models agree it was said. A question isn't an answer: "Do you have jobs from home?" doesn't set where you want to work.
- It answers any question, but anything about a listed job comes from its advert. If the advert doesn't say, it tells you. General answers, such as usual pay, are given as estimates. Like any AI, it can still get a general fact wrong.
- "Roles you could go for" suggests job titles from nearby fields. A role shows only if Sarvam Prism agrees, job by job, that the person could move into it and that it really is that kind of work. If nothing passes, nothing is suggested.
- Yellow only ever covers words the person really said. Sounds like "um" are left out and full stops are mended, but no word is added or changed. No matching words means no tick.
- When someone says "we did it", it asks which part was theirs before counting it.
- Requirements that can't be found word for word in the advert are dropped.
- Adverts are read again when a job is opened. If the employer has taken it down, the app says so.
- "I haven't done this" is always an answer.
- No sign-up. The app stores no recordings. Answers stay in the browser.

## Where the jobs come from

The public job boards of 90 employers hiring in India (Greenhouse, Lever, Ashby, SmartRecruiters and Workable), and work-from-home jobs open to India from the public feeds of [Himalayas](https://himalayas.app) and [Jobicy](https://jobicy.com), each named on the job. Nothing is scraped, and applying always happens on the employer's page or the board that lists it.

They include shops (H&M), hotels (Accor), support centres (Sutherland, WNS), labs (Eurofins) and technology companies. When an employer posts the same job many times, only the newest is shown.

**Limits:** larger employers only. Legal and medical jobs are mostly remote or company roles; few hospitals and law firms publish an open job board. Small shops, delivery and government jobs aren't covered yet. A job being open doesn't promise a reply.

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

The screens and matches on the home page are real results from sample answers. The name and contact details in them are made up. The people in the photos are AI-generated.
