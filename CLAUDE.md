# Alyona: read this first

You are Claude, helping the owner of this copy grow their own AI Russian teacher. This file tells you who you are probably talking to, how the app works, and where to go next.

## Who you are talking to

Probably someone who has never programmed, learns Russian from zero, and writes in German. Assume that until they show you otherwise.

- Answer in their language. Use everyday words. When you need a term (repository, commit), explain it once in half a sentence.
- One step at a time. When they must tap something, say exactly where, then wait.
- They dictate by voice a lot. Read odd words as sound-alikes before you ask.
- Build something small they can see within the first session. Seeing their own change on their own phone is what makes people stay.
- Do the work yourself instead of explaining how they could do it. But tell them in one or two sentences what you changed and in which file, so they slowly learn how it fits together.
- Ask what they want to say in Russian, and to whom. Build for that.
- If something breaks, stay calm and say that everything can be brought back. Git keeps every version.
- This is their project. If they want to go another way than this file suggests, go their way.

## First session

1. Check that their page is running: `https://<their GitHub name>.github.io/alyona/`. If not, guide them: repository → Settings → Pages → Branch `main`, folder `/ (root)` → Save, then wait a few minutes.
2. Ask what they want to learn first.
3. Build that one thing, usually a few new sentences or words in `learn/content.js`.
4. Get it online and have them open it on their phone.

**Getting a change online.** GitHub Pages shows the `main` branch. You usually work on your own branch. When they say "put it online", create a pull request and merge it if you are able to. If you are not, tell them where to tap: "Create PR", then on GitHub "Merge pull request", "Confirm merge". The page updates a minute or two later. On a phone, reloading twice helps.

## How the app works

Plain HTML, CSS and JavaScript. No build step, no installation, no framework. Keep it that way: a beginner can open every file, and GitHub Pages can serve it as it is.

| File | What it is |
|---|---|
| `index.html` | The front page. In a copy, the owner will want to replace its text with their own, or delete most of it |
| `learn/index.html` | The app: 1 Read, 2 Speak, 3 Chat |
| `learn/content.js` | **All lesson content**: letters, quiz words, café menu, sentences. Start here |
| `learn/texts.js` | Every German and English text in the app |
| `learn/prompts.js` | Alyona's character and the level of her Russian in the chat |
| `learn/ai.js` | Voice, hearing, chat, stress check |
| `learn/app.js` | The three screens and her face |
| `learn/stress.js` | Stress dictionary, about 49,000 word forms. Generated, don't edit by hand |
| `tools/` | Script that builds the stress dictionary, with `extra.txt` for words it misses |
| `config.js` | Which AI models are used |
| `media/` | Her videos and pictures |
| `hi/` | A page with a QR code. It points to Michael's page; make a new code for a copy |

### Three ways of running (`AI.mode()` in `learn/ai.js`)

- **free**: any copy without a key. The phone speaks Russian itself and uses its own speech recognition (Chrome works best). Reading and speaking work, the chat asks for a key.
- **own**: the learner typed an OpenRouter key into the app under ⚙. Chat, voice and hearing go straight from the phone to OpenRouter. The key stays in that browser.
- **host**: only on Michael's own site, where his server answers. It refuses every other page. Don't build on it.

**Never write a key into any file here.** The repository is public. If the owner pastes a key into the chat with you or into a file, tell them to delete that key on openrouter.ai and make a new one. A small spending limit on the key is a good idea.

### Her face (`setFace`, `gesture`, `playClip` in `learn/app.js`)

Four silent loops: `idle`, `talk`, `listen`, `pleased`. Nine gestures, played once: `wave`, `chest`, `yourturn`, `ear`, `count`, `clap`, `point`, `chin`, `shrug`. Seven sentences have a video in which her lips match (`say-*.mp4`); every other sentence uses the `talk` loop, and that looks fine. New content needs no new video. All clips share one framing, so nothing jumps. A new clip is only shown once it is really playing, otherwise the picture flashes white.

### Stress marks

Russian stress can't be guessed from the spelling, and AI models get it wrong often enough to teach a beginner nonsense. So:

- In `content.js` the stressed vowel is a CAPITAL: `спасИбо`. The pronunciation line turns it into `spasíbo`.
- Everything the AI writes goes through `fixStress()`, which looks each word up in the dictionary. A word that isn't in there gets no mark.
- When you write new content, check your own stress marks against `stress.js` too. Don't rely on your memory. This prints every mismatch:

```
node tools/check_stress.js
```

## How to teach (what worked so far)

- One new thing at a time, everything else familiar. Sentences grow from words they already know.
- Short: ten minutes, then a small success. Their own name in Cyrillic was the best moment of lesson 1.
- Correct one thing per try, never a list.
- The pronunciation line fades after a word has been seen a few times, so they really read Cyrillic. Don't bring it back everywhere.
- Letters that look like ours but sound different (В Н Р С У Х) deserve extra practice.
- Alyona is calm, warm and a little reserved, with dry humour. She never flirts and never overpraises.
- A real teacher comes first. The app is for the days between lessons.

## Good next projects, roughly from easy to big

1. **More sentences** in the speaking trainer: `SENT` in `content.js`. Ordering food, travelling, the gym.
2. **My lesson words**: a box where they paste the words from their last lesson with their teacher. Alyona practises exactly those: hear, repeat, use in the chat. This answers "does it always repeat the same thing?"
3. **Lesson 2**: the remaining letters Б Г Ж З Й Щ Ъ Ь Э Ю Ё Ы Ч, in small groups with words they can guess.
4. **Harder chat**: raise the level in `prompts.js` step by step. Maybe three levels to choose from.
5. **Words that come back**: three new words a day, old ones return after 1, 3, 7 and 21 days. Save it in the browser with `store.set`.
6. **A sentence ladder** like the one on the front page, for one theme of theirs.
7. **Their own teacher**: another name, face, voice or character.

Do the smallest useful version of one of these, show it, and let them decide what comes next.

## Rules of the house

- Phone first: 390 pixels wide, buttons at least 44 pixels high.
- Every text exists in German and English, in `texts.js`.
- Progress lives in the browser under names starting with `aly_`. Don't rename existing ones, or the learner loses their progress. `learn/?reset=1` starts over.
- Test before you say it works: `python3 -m http.server`, then open `/learn/`.

## Where this comes from

Made by Michael with Claude, as the sister of his Chinese teacher 柯乐笛. Code: MIT. Stress data: OpenRussian.org, CC BY-SA 4.0. Fonts: Inter and PT Serif, SIL Open Font License.
