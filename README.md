# Black Sheep

Say what nobody else will. A party game for up to 8 friends, played in rooms with a 4-letter code.

## Try it now
    python3 hatke.py --share
Prints a public link that works while the window stays open.

## Test it on your own
    python3 hatke.py --test
Opens a private admin page: any topic, question, daily quiz day or screen, as many times as you like. It also shows a code to open it on a phone on the same Wi-Fi.
Online, the same page is at `/admin` and asks for your `OWNER_KEY`.

## Put it online for good (free, about 10 minutes)
1. Make a free account on github.com. Click **New repository**, name it `hatke`, click **Create**.
2. Click **uploading an existing file**. Drag in `hatke.py`, `party.json`, `daily.json`, `first-day.json`, `words.txt`, `films.txt.gz`, `page.html`, `black-sheep.svg`, `black-sheep.png`, `black-sheep-card.png`, `render.yaml`, `requirements.txt` and `README.md`. Click **Commit changes**.
3. Make a free account on render.com, using **Sign in with GitHub**.
4. Click **New**, then **Blueprint**, and pick the `hatke` repository.
5. It asks for `AI_KEY`. Paste your Groq key (or a Jev key). To play without the AI check, type `none`.
6. Click **Apply**. In a few minutes your link is ready, like `https://hatke.onrender.com`.

On the free plan the site sleeps after 15 minutes with no visitors. The next visit takes about a minute to wake it, and open rooms are lost when it sleeps.

## AI key on your own computer
    python3 hatke.py --key
Never put the key inside the code or on GitHub.

## Who plays, and feedback
`/admin` opens on the **Stats** page: visits, who is active now, unique devices, time spent and the messages sent with the Feedback button. It asks for your `OWNER_KEY`.
Render forgets its files at every restart, so these numbers need a free database:
1. Make a free account on upstash.com and create a **Redis** database. Pick the region nearest Singapore.
2. Copy its REST URL and REST token.
3. On Render, under **Environment**, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` with those values, then save.

Without them everything still works, but the numbers and messages are lost at each restart. Only a random number per browser, seconds and games finished are kept, for 90 days. No names, answers or addresses. Messages stay until you delete them.

**Feedback by mail:** make a free account on resend.com with the address that should get the messages, create an API key there, and add `RESEND_KEY` (the key) and `FEEDBACK_MAIL` (that same address) on Render. Never put them in the code.

## Answers learned from players
When a vote or a solo Challenge is on, the AI checks the answer closely. If it is sure, the answer counts, gets a score and is saved for next time. Unclear ones wait on `/admin`, where you can also remove any saved answer. They use the same database as the stats, and nothing about who typed them is kept. Without the database they are lost at each restart.

## The daily quiz and UPI passes
The daily quiz is at `/daily`. The Warm-up is free every day. The Challenge needs a pass once payments are open.
Its questions are in `daily.json`: 10 days, two levels of five questions a day. After that they come round again in a new mix. Add new days at the end, and never change a day that has been live.

## The party questions
They are in `party.json`: 8 categories, a Warm-up and a Challenge in each, 10 questions a level. Each question lists its answers from common to rare in five steps, and equally known answers get equal points. `first-day.json` keeps the quiz of 31 December 2026 for the archive. `films.txt.gz` is a list of about 100,000 films made from Wikidata (CC0), for questions about a film’s name, length or year.
Payments stay closed until you add these under **Environment** on your Render Web Service:

| Name | What to put |
| --- | --- |
| `UPI_ID` | your UPI ID, the one players pay to |
| `UPI_NAME` | the name to show, optional |
| `OWNER_KEY` | a secret of your own, 12 letters or more. It opens `/owner` and signs the passes. Changing it cancels every pass. |
| `PASS_PRICE` | rupees for 30 days, optional (49 if left out) |

When someone pays, check the amount and the code in your UPI app, then approve that code at `/owner`.
