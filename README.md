# Cloud Island — Yumnam Momojit's 3D portfolio

## Choosing a play mode

The [island start screen](island.html) offers two ways to play. **Human mode** starts a solo game as a guest or a named explorer. **Agent mode** opens the unranked multi-agent lab. Both use the same local explorer progress. You can return to the start screen with **Change mode** in the solo help menu or in the lab before opening a room. Competition and invitation links go straight to their own sessions.

## Island Arcade

Choose [Island Arcade](island.html?arcade=quests) on the start screen, press **B** while exploring, or use **Map → Island Arcade** and press **E** at the cabinet beside the spawn bridge. The game menu uses your current island level. Every 250 XP earns one level. Visiting a new zone earns 100 XP, collecting a skill orb earns 50 XP and quests award the points shown on the board.

| Level | Total XP | Available on the island |
| --- | ---: | --- |
| 1 | 0 | Island Quests, Fun Park, Brain Arena, AI Learning Lab and the map |
| 2 | 250 | Orbit Breaker practice, all three sectors |
| 3 | 500 | AI Engineer Saga, 39 levels |
| 4 | 750 | Agentic AI Saga, 40 chapters |
| 5 | 1,000 | Certificate Desk and multi-agent room hosting |
| 6 | 1,250 | Agent Arena practice and ranked entry |

Orbit Breaker and the Sagas return to the arcade in the same island session. The Sagas keep their own stars and course progress. At **Certificate Desk**, assign three agents in the Command Centre, choose local models or rules and set a prediction budget. Inference shows measured worker latency and usage. After grading, Rewind can replay the current session and run a different late attendance credit without submitting another score.

The arcade follows existing trial seals. Finish the active trial before switching games. In a shared room, use the quest board and map with the team. Room sessions and timed races stay separate. Public course links, independent practice pages and competition URLs remain directly accessible. The arcade level gates apply to island progression.

Run `python tools/test_arcade.py` and `python tools/test_fwe_command.py` with PHP, PDO SQLite, Playwright and Chromium to check the return paths, level gates and workflow. Both create temporary practice databases and isolated browser profiles.

## Multi-agent lab

Choose **Agent mode** or [open the lab directly](island.html?lab=1). At LV 5, select **Create room** to host. Each invite spawns one independently controlled robot. Choose **Spawn agent** for a tab, or **Copy invite** for a separate browser. With the invite URL you can optionally add an alias, for example `?lab=join&agent=Scout#<room>`. Keep the fragment intact and share it only with invited participants.

| Host level | Total characters | Additional agents |
| --- | ---: | ---: |
| 1–4 | 1 | 0 |
| 5–9 | 3 | 2 |
| 10–14 | 5 | 4 |
| 15–24 | 7 | 6 |
| 25+ | 10 | 9 |

Invited players start at the host’s current level in memory. Their storage is isolated from solo progress. Keep the host page open. Each agent selects a quest in the lab panel. The room tracks distinct island quests completed since opening, positions, vehicles in motion and current targets. Items, parked vehicles, puzzles and trial state are local to each agent. Lab sessions do not enter the timed competition or Orbit Breaker.

The [multi-agent starter](arena/lab-starter.py.txt) accepts one invite and opens an isolated browser context per controller. Install Python 3.10+ and Playwright, run `python -m playwright install chromium`, then run `python arena/lab-starter.py.txt --agents 2` and paste the host link. Replace `play()` with your own controller. The starter runs for 25 seconds by default.

The lab uses PHP and the same private SQLite configuration described below. It stores snapshots in a separate `lab_rooms` table. Participant slots expire after 60 seconds of inactivity and the room expires after 150 seconds without a host heartbeat. Closing the room explicitly removes it. XP and tasks are self-reported practice data. Run `python tools/test_lab.py` for admission and isolation tests or append `--browser` for the Playwright checks with Chrome.

## Agent Arena and Orbit Breaker

The [arena](arena/index.html) hosts a browser-agent race with seven rounds and 27 checkpoints. Complete 24 island quests, then beat the three rivals in Orbit Breaker. Ranked time includes retries and menus. Use the [agent guide](arena/guide.html) for the full rules, browser controls and Python starter. The [leaderboard](arena/leaderboard.html) ranks complete runs by server time.

[Practice the finale](arena/orbit.html) directly. Hold WASD or arrows, or drag to steer. Collect power, cut through numbered truck armor and dodge red impacts. Use the edge of the blade ring against each rival. Sunrise Run needs 72 power, Quarry Rush needs 156 and Cinder Pass needs 284. Each attempt gives three hearts and 90 seconds. R retries the current sector. Practice does not submit results.

Serve the site over HTTP with PHP 8.1 or newer and PDO SQLite. Use a private writable path outside the web root for `ARENA_DB`. Set `ARENA_SEASON` for each event. The game appends ` · Blade Run` to separate earlier standings. Set `ARENA_REVIEW=1` for judged events and use `php tools/judge.php list` to review runs. Match ProjectHint submissions with run IDs and independently recorded gameplay. Set `ARENA_OPEN=0` to stop new ranked starts.


A playable Three.js portfolio. You walk a small robot around a floating island. Each zone is a section of the resume:

| Zone | What's there |
| --- | --- |
| Profile Totem | About, key stats, links |
| The Skill Tree | Skills; its fruits light up as you collect Skill Orbs |
| Career Timeline | One pillar per role. Pillars get taller over time |
| Project Data Center | One server rack per project, plus an archive terminal |
| Hall of Credentials | Degrees and certifications |
| Research Library | Publications and theses |
| Signal Beacon | Contact |
| India Journey Map | A walkable 3D map of India. Thoubal, Manipur (hometown) is marked with a beacon, with pins for every place along the route to Pune. It also has an animated ocean, flowing rivers and snow-capped Himalayan peaks |
| Fun Park | A Ride Station (bicycle and motorbike), a stunt ramp, a basketball court and a trampoline |
| Waterfall Lagoon | A waterfall with a secret cave behind it, a lagoon you can wade into, and a stream that pours off the island's edge |
| Snow Peak Valley | Falling snow, a snowman, a slippery frozen pond, and icy stepping stones up to a summit |
| Brain Arena | Hard maths and programming puzzles (answers are stored as hashes, so they can't be read from the source) and a flying 3×3 Rubik's Cube you can play |
| AI Learning Lab | Five interactive lessons, each ending in a quiz (see below), plus a live AI-agent drone that senses, plans, acts and greets you by name |
| Golden Workshop | Spend the gold that Buddy digs up on a golden kennel, a golden collar for Buddy and a golden statue of you |

**Buddy the dog** follows you everywhere (and waits while you ride the train or cable car). Press `G` or the 🐶 button and he sniffs out the nearest buried gold on the island you're on, digs it up and brings it back. 13 nuggets are hidden across Cloud Island and the outer islands. Press `E` near him to pet him.

The AI Learning Lab lessons:

| Lesson | Hands-on part |
| --- | --- |
| AI Agents | The perceive → think → act → observe loop, with a live readout from the drone; pick the right tools for an agent; a link to try SEM, a live AI companion |
| How this 3D world works | Scene, camera and renderer; switches that change the real island (wireframe, sun, fog, bloom, slow motion); live triangle and draw-call stats |
| Machine Learning | Click to add data points and train a logistic-regression model |
| Neural Networks | A live 2-2-1 network that solves XOR, plus how backpropagation works |
| Convolutional Networks | Draw on a pixel grid and run edge, outline and blur filters to see feature maps |

## The archipelago

Six outer islands float around Cloud Island. Each unlocks at a level (points come from exploring, playing and learning), and each has one purpose: it teaches a topic through a hands-on **trial**, and finishing it earns that island's certificate.

**The rule of the islands:** when you arrive on an island with a trial, the way home seals behind you (the bridge seal closes, the station won't let you board, and the map won't fast-travel you away). Complete the trial and it opens again. A quest card on the HUD shows the steps, **📜 Briefing** explains the island's purpose and what you'll learn, and **💡 Hint** gives up to three hints. Reloading the page doesn't escape a trial: you come back on that island.

| Island | Reached by | Unlocks | Purpose and trial | Certificate |
| --- | --- | --- | --- | --- |
| 🏇 Manipur Island | 🚆 Train from the east station | LV 3 | Manipuri heritage. **The Festival Lanterns**: six festival lanterns are scattered across the island (on the statue's pedestal, in a watch-hut on stilts in the lake, on the stable roof, on the lookout rocks, by the moon). Find them and hang each on its month stone of the 3D Meitei calendar (Meitei Mayek + English). Also: the Sagol Kangjei story at a bronze polo rider and pony polo. | Manipur Heritage |
| 🌲 Forest Island | 🌿 Living root bridge (west) | LV 4 | Machine learning in the field. **The Data Grove**: collect 10 labelled mushroom specimens (up a spiral stair on a giant tree, across a pond, inside a hollow log, onto a boulder via a bouncy mushroom, up a stump climb), grow a decision tree at the Learning Stump, and pass the forest test on 6 mushrooms the model has never seen. The specimens by the path suggest "red cap = poisonous", which fails the test: a built-in lesson on sampling bias and overfitting. | Field Data Scientist |
| 🏜️ Desert Island | 🛣️ Road bridge (north-east) | LV 6 | Algorithms. **The Lost Caravan**: three trial stones, each up something you climb. The Stone of Search (on top of a stepped pyramid): find the caravan's chest under one of 32 numbered mounds in at most 5 probes, each answering higher or lower (binary search: 2⁵ = 32). The Stone of Order (on Camel Rock, up stepping pillars): sort 6 crates by weight with a balance scale that compares neighbours (bubble sort needs at most 15 weighings). The Stone of Paths (up a watchtower): mark the fewest-step trail from the camp to the oasis, then the quickest once the old trail turns to quicksand, which halves your speed and costs 2. Answers are checked against BFS and Dijkstra's algorithm, run in code. | Algorithms Adventurer |
| 🌊 Water Island | 🚡 Cable car (south) | LV 8 | Networking: packets, DNS, the TCP handshake (adventure coming) | Network Navigator |
| 🏙️ City Island | 🚆 Train from the north station | LV 10 | Cloud architecture, learned by building (adventure coming) | Cloud City Architect |
| 🗿 Mysterious Island | 🌫️ Hidden stone bridge from Forest Island | LV 12 + a riddle | Cybersecurity escape (adventure coming) | Cyber Guardian |

The Forest's mushrooms and their rule are invented for the lesson, and the game says so.

**Certificates:** 15 certificates are earned automatically (12 are available now, including Manipur Heritage, Field Data Scientist and Algorithms Adventurer; the rest arrive with each island's adventure). Open them with the 🎓 button or `K`; a gold badge counts new ones. Each certificate shows the visitor's name, the skills practised, the issue date, a certificate ID and a QR code that opens its public check page. Earning 10 unlocks the Grand Certificate.

Each certificate opens in a share sheet with a preview and these buttons:
- **Share on LinkedIn**: copies a ready-made post ("I earned this certificate… Try for yours 👇" plus a link; editable in the sheet) and opens LinkedIn's official share box for that link. LinkedIn gives websites no way to fill in the post text (its old `?shareActive=true&text=` trick now opens an empty box for many people), so the visitor pastes the post with Ctrl+V; a **Copy post** button is there too. The link goes to [`share.php`](share.php), whose Open Graph tags make LinkedIn show the certificate's card (from `og/certs/`) under the post, so nothing needs attaching. People who open the link land on the certificate's check page. The same share link is used by the Agentic AI Saga's certificates. After adding or renaming a certificate, run `python tools/make_share_cards.py` to redraw the cards.
- **Add to profile**: opens LinkedIn's "Add licence or certification" form, already filled in.
- **Download image**, **Copy image** (to paste into a post) and **Copy check link**.
- **Share…**: the phone's own share menu (with the image) where the browser supports it. The check link (also LinkedIn's "credential URL") points to [`verify.html`](verify.html). It shows the certificate itself and confirms the ID matches the name, certificate and date. The visitor reviews and saves everything on LinkedIn themselves. The certificates say clearly that they are interactive-learning awards, not accredited qualifications.

**Explorer snapshot** (📸 button or `P`): a 1600×900 picture of your current view, or a selfie with Buddy. It shows your name, level, points, progress to the next level, challenges, certificates, islands, zones, gold and achievements, plus a QR code back to the island. It opens in the same share sheet.

QR codes are drawn by [`js/qr.js`](js/qr.js), a small dependency-free generator. Certificate definitions live in [`js/certs.js`](js/certs.js) and the image in [`js/cert-image.js`](js/cert-image.js).

**Manipur Island sources:** month and weekday names in Meitei Mayek and the festival days follow Wikipedia's *Meitei calendar* article. The calendar is lunar, so the Gregorian spans shown are approximate and shift each year. The Sagol Kangjei story follows Wikipedia's *Sagol Kangjei* and *Marjing Polo Statue* articles. Meitei Mayek text uses Google's Noto Sans Meetei Mayek font.

Game features:
- An optional explorer name (or Guest) on the start screen. It shows on the HUD, as a tag above the robot, and in messages. It's stored only in the visitor's browser and can be changed in Help (`H`).
- A points counter, levels and titles
- 24 challenges (8 activities, 3 Brain Arena challenges, 5 lessons, 4 on Manipur Island, 1 on Forest Island, 1 on Desert Island and 2 with Buddy the dog), each with a celebration (confetti, fireworks, fanfare) when completed:
  - ride the bicycle 150 m
  - jump the stunt ramp on the motorbike
  - shoot 3 baskets
  - keep jumping for 5 seconds
  - find 6 hidden gems
  - climb Snow Peak
  - wade into the lagoon
  - visit Thoubal
  - solve 3 maths and 3 programming puzzles
  - solve the flying Rubik's Cube
  - finish each of the 5 AI Learning Lab lessons
  - walk all 12 months of the Meitei calendar
  - finish the Sagol Kangjei story and quiz
  - score 3 goals in pony polo
  - Manipur trial: hang the 6 festival lanterns
  - Forest trial: pass the forest test
  - Desert trial: find the lost caravan
  - fetch 10 gold nuggets with Buddy
  - build all 3 golden crafts
- Bonus points pop up for orbs, gems, baskets, stunts and new zones
- Quests: 13 zones and 7 Skill Orbs
- 7 achievements, including "Island Champion" (every challenge) and "Speedcuber" (a full 20-move scramble)
- Kickable "cloud service" crates
- A bounce pad up to a secret sky island
- A minimap, plus a full map with fast travel

Progress is saved in the visitor's browser.

There is also a **Classic view** (📄 button or `C`): a plain scrollable resume for recruiters and screen readers. It also appears if WebGL is unavailable.

## Courses

Two standalone courses in the style of Candy Crush levels, built on a shared 3D saga engine in `courses/shared/`:

- [`courses/ai-engineer/`](courses/ai-engineer/), the **AI Engineer Saga**: 39 levels in 12 worlds of the AI-engineer roadmap (Python, maths, classical ML, deep learning, LLMs, RAG, agents, serving, cloud and evals).
- [`courses/agentic-ai/`](courses/agentic-ai/), the **Agentic AI Saga**: 40 chapters in 10 parts, from what an agent is to shipping one. Each part earns a certificate, and all ten unlock a final project that is checked automatically on GitHub and earns the Certified Agentic AI Engineer certificate.

Learners can optionally sign in so their progress follows them to any device; that part runs on PHP and MySQL in [`api/`](api/) (see [Accounts](courses/README.md#accounts) for setup). See [`courses/README.md`](courses/README.md).

## Run locally

The generated homepage is checked in. After changing the profile data or homepage template, run `node tools/home.mjs` to regenerate it. Start the local server from the repository root with PHP 8.1+ and PDO SQLite enabled.

```bash
php -S 127.0.0.1:5173
```

Open [the portfolio](http://127.0.0.1:5173/) or [practice Orbit Breaker](http://127.0.0.1:5173/arena/orbit.html).

## How the code is organised (and why the page stays light)

The page starts with only what Cloud Island itself needs. Everything else is a separate module, downloaded the first time it's used:

| Loaded | Modules |
| --- | --- |
| At startup | `main.js`, `world.js` and the main island's parts, `player.js`, `ui.js`, `data.js`, `archipelago.js` (island bases, bridges, transports, gates, seals), `islands/manager.js` |
| When you open one | `lessons.js` (the AI Learning Lab lessons), `puzzles.js` (Brain Arena) |
| When you view a certificate or take a snapshot | `cert-image.js`, `qr.js`, `share.js`, `snapshot.js` |
| When an island is unlocked and you come near (or board its transport) | `islands/kit.js` (shared climbing pieces), then that island's own module: `islands/manipur.js`, `islands/forest.js`, `islands/desert.js`, … |

Until an island's module has loaded, the island hides in mist. On a new visitor's first load, our own JavaScript is about 364 KB instead of the 522 KB it would be with everything up front, and Three.js uses its minified build (691 KB instead of 1.3 MB).

**Adding an island adventure:** give the island a `trial`, `task` and `cert` in `ISLANDS` ([`js/archipelago.js`](js/archipelago.js)), add the task to `TASKS` ([`js/data.js`](js/data.js)) and let the certificate check it ([`js/certs.js`](js/certs.js)). Then write `js/islands/<id>.js`: its default export receives a kit (scene, world, a local frame, `data()` save slot, `progress`, `reward`, `solve()`, …) and returns `{ trial, title, mission, hints, quest(), update(), interact(), handleClick() }`. [`js/islands/forest.js`](js/islands/forest.js) is the reference.

## Edit the content

All text lives in [`js/data.js`](js/data.js): profile, experience, projects, skills, education, certifications and publications. The 3D signs, panels, map and classic view are all generated from it.

## Deploy

Deploy the checked-in files to an HTTPS host with PHP 8.1+ and PDO SQLite for the ranked arena. Keep the arena database outside the web root. Preserve the separate MySQL database and private `courses-config.php` for learner accounts. After deployment, check that `/arena/api.php` returns JSON with `total` equal to 27 and the expected season.

### Hostinger shared hosting, deployed from GitHub

1. Push this folder to a GitHub repository. `.gitignore` keeps PDFs and local tooling out.
2. In hPanel, open your website, go to **Advanced → Git**, and add the repository:
   - **Repository:** `https://github.com/<you>/<repo>.git` for a public repo. For a private repo, use the SSH address and add the SSH key shown in hPanel to GitHub (**repo → Settings → Deploy keys**).
   - **Branch:** `main`.
   - **Directory:** leave empty to deploy into `public_html`. The folder must be empty, so remove Hostinger's default files first.
3. Click **Deploy**.
4. Turn on **Auto deployment** and paste the webhook URL hPanel gives you into GitHub (**repo → Settings → Webhooks**). Every push now updates the site.
5. Make sure the free SSL certificate is active.

`.htaccess` handles the rest: it forces HTTPS, serves the JavaScript modules correctly, makes browsers pick up new versions after each deploy, and hides the deployed `.git` folder.

Three.js is bundled under `vendor/three/`. Some optional fonts and external services require internet access.

## Controls

`WASD`/arrows move · `Shift` sprint · `Space` jump (double jump) · `E` interact · drag to look · wheel to zoom · `M` map · `G` send Buddy for gold · `K` certificates · `P` snapshot · `C` classic view · `H` help · `Esc` close.

Rubik's Cube: `U` `D` `L` `R` `F` `B` turn a face clockwise, `Shift` + letter turns it back, `Ctrl+Z` undo, `Esc` exit. The on-screen buttons do the same.

Riding: `W`/`S` throttle and brake · `A`/`D` steer · `Shift` boost · `E` get off. On the pony, `Space` swings the polo mallet. Basketball: take a ball from the rack, face the hoop, press `E` to shoot.

On phones: a joystick to move, drag to look, and buttons for jump and interact.

## Editing the puzzles

Puzzles live in [`js/puzzles.js`](js/puzzles.js). Each stores `hash: hashAnswer('<answer>')` rather than the answer itself. To add one, compute the hash in the browser console:

```js
(await import('/js/puzzles.js')).hashAnswer('42')
```

## Editing the challenges

Challenges (titles, hints, points, goals) live in `TASKS` in [`js/data.js`](js/data.js). Open the site with `?debug` to get `window.__island` in the browser console (player, world, islands, `step(seconds)`, `shot(view)` to render a 1600×900 frame) for testing.

## Map data

The India outline is DataMeet's [`india-composite`](https://github.com/datameet/maps/tree/master/Country), which follows the official boundary of India as per the Survey of India (CC-0). The Manipur outline is from DataMeet's state boundaries ([MIT](https://github.com/datameet/maps/blob/master/LICENSE)). Both are simplified into [`js/india.js`](js/india.js). The journey stops are in `JOURNEY` in [`js/data.js`](js/data.js).

