# You Did That

People leave out the good things they did, or give the credit away: "We managed it somehow."

You Did That is a voice interviewer. You talk about something at work, and it notices what is missing. When you say "we", it asks which part was you. When there is no result, it asks what changed. After a few questions you have a story in your own words, ready to tell in an interview.

It works for any job, and for people who haven't had one yet.

Built for the Sarvam Year-End Hackathon, December 2026. Open Initiative track.

## How it works

1. Pick a starting point and the language you think in.
2. It asks out loud. You answer, and your words appear as you talk.
3. It fills in four parts: what was happening, what you did, what changed, and how we know.
4. You get a story to tell, the same story in English, and one line for a resume.

## What each Sarvam model does

| Model | Job |
| --- | --- |
| Saaras v4 | Writes down each stretch of speech while you are still talking |
| Sarvam Prism | Decides which parts of the story are there, and whether "we" is hiding what you did. Checks the finished story for anything you didn't say |
| Sarvam 105B | Asks the next question about something you mentioned, and writes the story |
| Bulbul v4 Flash | The interviewer's voice |
| Mayura | Puts the opening question into your language |

## Keeping it honest

- The four parts only show words you really said.
- Numbers in the finished story are checked against your answers. A story with a number you never said is written again, and flagged if it is still there.
- Nothing is asked more than twice, and an interview never goes past eight answers.
- A short pause never ends your answer. A long one does, or you can press the button.
- The app keeps no recordings. Finished stories are saved only in your browser.

## Run it

```
cp .env.example .env    # add your Sarvam API key
npm run dev             # http://localhost:3000
npm test
```

On Vercel, set `SARVAM_API_KEY` in the project settings. There is nothing to build.

## What existed before the hackathon

The builder also makes Rolewise, an interview preparation app. This is a separate product with new code, written during the hackathon.

Fonts: Baloo 2 family and Anek, both by Ek Type, under the SIL Open Font License.
