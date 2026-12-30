# Hatke

Say what nobody else will. A party game for up to 8 friends, played in rooms with a 4-letter code.

## Try it now
    python3 hatke.py --share
Prints a public link that works while the window stays open.

## Put it online for good (free, about 10 minutes)
1. Make a free account on github.com. Click **New repository**, name it `hatke`, click **Create**.
2. Click **uploading an existing file**. Drag in `hatke.py`, `render.yaml`, `requirements.txt` and `README.md`. Click **Commit changes**.
3. Make a free account on render.com, using **Sign in with GitHub**.
4. Click **New**, then **Blueprint**, and pick the `hatke` repository.
5. It asks for `AI_KEY`. Paste your Groq key (or a Jev key). To play without the AI check, type `none`.
6. Click **Apply**. In a few minutes your link is ready, like `https://hatke.onrender.com`.

On the free plan the site sleeps after 15 minutes with no visitors. The next visit takes about a minute to wake it, and open rooms are lost when it sleeps.

## AI key on your own computer
    python3 hatke.py --key
Never put the key inside the code or on GitHub.
