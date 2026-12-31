# Ms. Mack’s Micro Econ Power Lab

A password-protected study site for AP Microeconomics (Blocks 2, 4, 5 and 7). AP Macroeconomics now has its own site: https://smackenzie-ux.github.io/Ms-Macks-Macro-Power-Lab/

- **78 topic practices** (every AP topic in both courses), each with its own questions
- **Unit Review** (12 questions) and **Unit Test** (15 questions) for all 12 units, plus a 60-question **Final** (AP exam length)
- **Bonus Practice Tests** built from each student's weak topics, with brand-new questions
- A **report** after every review and test, a **My report** page for each course, and a saved list of **flagged questions**
- **Fun extras:** XP levels (Econ Rookie → Invisible Hand), 28 badges, Ms. Mack hot takes, a unicorn stable to collect and dress up, a Daily Econ Drop with a streak counter, a stock ticker and an Econ News ticker
- **Vocab & Key Concepts** with graded repetition: each term climbs 5 levels (pick the definition → name the term → spot it in an example → type it → type it from an example). Misses drop a level and come back first.
- **Boss battles** for all 12 units, **escape rooms** for every unit, and a **Graph Speedrun** for each course
- **Econ Smackdown for each course: a 90-second quick-fire game with 3 hearts, combos, speed bonuses and saved high scores (126 questions of its own, always open)
- Ms. Mack's Unit 1, Unit 2 and Unit 4 (Micro) Power Labs, the Macro Unit 4 Power Lab, the Monopoly Power Lab, the Monopolistic Competition Power Lab, the Run a Firm: CEO Challenge game and the Escape the Cartel escape room as bonus labs

## Daily Do Now

- One game for every class day in Units 1 to 6 and the mock review (46 games, 18 questions each: 15 on the topic, 3 review). Each has its own link: `#/donow/play/<first date>`. `#/donow` always shows the newest one. Students can see every Do Now but can play it only on its class days (`d` and `d2` in the content). Teacher mode can play any of them.
- Every student picks an avatar. When a Do Now closes, the 10 best scores in **each class** win that day's skin, and the 10 best of **all classes combined** win the sparkling Econ Star skin. The Google Sheet script decides who won. Ties count.
- A student's first finish is the one that counts. There are no make-ups or replays once a Do Now closes. Finished ones can still be reviewed.
- The leaderboard shows a nickname (or first name and last initial), class, avatar and points. Anyone with the script's address could read it, so ask students to pick nicknames.
- **Moving a student to another class:** change the class on their row in the Students, Progress, DoNow and Gradebook tabs, then clear their PIN cell so they can pick a new one.
- After any change to `leaderboard/Code.gs`: paste it into Apps Script, then Deploy > Manage deployments > edit > New version > Deploy.

No question appears in more than one section.

## How unlocking works

| Activity | Unlocks when… |
|---|---|
| Topic practices | Always open |
| Unit Review | every topic practice in that unit is passed |
| Unit Test | the Unit Review is passed |
| Power Labs | the Unit Review is passed |
| Escape the Cartel | the Unit 4 (Micro) Test is passed |
| Boss battle and escape room | that unit's Test is passed |
| Smackdown, Speedrun, Vocab, Daily Drop | Always open |
| Course Final | every topic practice in all 6 units is passed |

"Passed" means 70% or better. You can change that, and the number of questions per review, test and final,
in the **SETTINGS** block near the top of `index.html` (open it on GitHub and click the pencil to edit).

Progress is saved in each student's browser on that device. There are no student accounts.

## Teacher mode

Sign in with the **teacher password** instead of the class password and everything is unlocked, so you can preview
any review, test or lab. A yellow bar at the top shows you are in teacher mode. Click **🔒 Lock** to sign out.

## Put it online with GitHub Pages (about 10 minutes, one time)

1. Sign in at <https://github.com>.
2. Click **+** (top right), then **New repository**. Name it, for example, `ap-econ-review`.
   Choose **Public** (free GitHub Pages needs a public repository; the questions and labs are encrypted, so
   people who look at the repository see scrambled text, not your content). Click **Create repository**.
3. Click **uploading an existing file**. Drag in **everything inside this folder**: `index.html`, `admin.html`,
   `lock.js`, `content.js`, `avatar.svg`, `README.md`, and the **`labs` folder** (drag the folder itself).
   Click **Commit changes**.
4. Click **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**,
   **Branch** to **main** and **/ (root)**, and click **Save**.
5. After a minute or two, your link appears at the top of that page:
   `https://YOUR-USERNAME.github.io/ap-econ-review/`. Share it with students along with the class password.

## Change the class password (twice a year)

1. Go to `https://YOUR-USERNAME.github.io/ap-econ-review/admin.html`.
2. Type your current **teacher** password, the new class password, and (optionally) a new teacher password.
   Click **Make new lock file**, then **Download lock.js**.
3. On GitHub, open the repository, click **Add file → Upload files**, drag in the new `lock.js`
   (it must be named exactly `lock.js`), and click **Commit changes**.

Within a couple of minutes the new password works and the old one stops working. Students who were remembered
on their device are asked for the new password. Their progress is kept.

## Turn on the gradebook (about 5 minutes, one time)

GitHub Pages can't store anything, so the gradebook uses a free Google Sheet that you own. Once it's on:
students sign in with their name, class code and a 4-digit PIN they make up; every finished practice, review,
test, final, boss battle, escape room, Smackdown, Speedrun, vocab round and Daily Drop is recorded; and their
progress (unlocks, XP, badges, unicorns, vocab levels) follows them to any device.

1. Make a new Google Sheet (name it something like "Econ Power Lab Gradebook").
2. Click **Extensions → Apps Script**. Delete what's there and paste everything from `leaderboard/Code.gs`. Save.
   Optional: put your class codes in the `CLASS_CODES` line, like `['P1','P2','P5']`.
3. Click **Deploy → New deployment**, choose type **Web app**, set *Execute as* **Me** and *Who has access* **Anyone**, then **Deploy**. Approve the permissions Google asks for.
4. Copy the **Web app URL** and send it to Claude, who adds it to the site and republishes.
   (Or do it yourself: on GitHub, edit `index.html`, paste the URL into the SETTINGS block as
   `sheetUrl: 'https://script.google.com/…/exec',`, list any class codes in `classCodes: ['P1','P2']`, and commit.)

The Sheet fills these tabs by itself:

- **Gradebook**: one row per student, with their best % on every activity and how many they've finished. Sort or filter it freely.
- **Results**: every finished activity with the time, score, minutes spent and the topics missed.
- **Students**: who has signed in. If a student forgets their PIN, clear their PIN cell and they can pick a new one.
- **Progress**: saved progress for device syncing. Don't edit it.
- **Scores**: the weekly Smackdown leaderboard. Delete a row to remove a nickname.

Good to know: scores come from the student's browser, so a very determined student could fake one. Use it for
practice tracking and completion, and give real grades from tests you give in class. If the Sheet can't be
reached, students can tap "Practice without saving" and keep working; nothing is lost on their device.
If you edit the script later, use **Deploy → Manage deployments → edit → Version: New version → Deploy** so the URL stays the same.

## Interactive lessons

Each lesson is a self-paced slideshow: short **Learn** slides, then exercises (fill-in notes, sorting, graph tasks,
calculations and AP-style questions). Students take notes in their notebooks and must finish **every exercise** to
complete a lesson. Lessons are always open and sit at the top of each unit under **Lessons**.

- Every AP Micro topic has a lesson: 36 lessons, 1.1 to 6.5.
- Each unit also has three FRQ Workshops, like the 3 FRQs on the AP exam (one 10-point question and two 5-point questions per unit). They use the same format as the Macro site's Unit 3 sequel FRQ: every part has an answer box, a "Show full-credit answer" button with the point-by-point answer (and the model graph), and self-score buttons. Scoring the last part marks the workshop done and earns 40 XP the first time. The FRQs live in the sealed content (`courses[].frqs`). Workshop 1 still counts toward unlocking the unit test.
- FRQs save by themselves (FRQ Workshops and the FRQs inside the labs). While a student works, the "Lessons BLOCK n" tab gets one row for the FRQ with a ✓ for each part they typed an answer to or checked. Once every part has a self-score, the score goes to Results and the Gradebook. If the internet drops, the work waits on the device and is sent automatically once it can be. Each signed-in student has their own copy on a shared laptop, and older work with no name on it is only used if the student says it is theirs. The words students type stay on their own device.
- Lessons earn XP: 5 for each exercise finished and 40 for finishing a lesson, each paid once. Three badges (Bookworm, Unit Wizard, Lesson Legend) unlock the headphones, magic wand and sparkles in the unicorn stable. To change the amounts, edit `LESSON_XP` in `index.html`.
- Students pick up where they left off, on any device (it's saved with the rest of their progress).
- The list of topics with lessons is the `lessons` line in the **SETTINGS** block of `index.html`.
- The lesson files are in the `lessons` folder and are encrypted like the labs.

**Tracking.** With the gradebook on, the Sheet gets one tab per class, named like **Lessons BLOCK 2**: one row per
student per lesson, the time they first opened it, and a ✓ under **Ex 1, Ex 2…** for every exercise they tried.
The **Lesson Key** tab lists what each exercise number is. These tabs are separate from the Gradebook tab.

**One-time step after updating the script:** paste the new `leaderboard/Code.gs` into your Sheet's Apps Script
(Extensions → Apps Script), save, then **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**.
The web app URL stays the same.

## How private is it?

The questions, answers and labs are encrypted (AES-256) and only unlock in the browser with a correct password.
Someone who finds the link but doesn't have the password sees only the sign-in screen, and the files on GitHub are
scrambled. It isn't bank-grade security: anyone you give the password to can share it, and a student who
already signed in could, with real technical effort, keep the unlock key after a password change. Treat it as a
strong lock on a classroom door, not a vault.

## Updating questions later

The questions live in the separate `source` folder that is **not** uploaded to GitHub (it holds the encryption key).
To change content, ask Claude in the "Units 3 and 4 Review AP Micro" project to edit and rebuild the site,
then upload the new `content.js` (and any changed lab files) the same way you uploaded `lock.js`.
