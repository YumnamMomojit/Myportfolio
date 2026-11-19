# Courses

Playable courses in the style of Candy Crush levels. Each one has a 3D saga map, levels with moves and stars, and real code after every win. They share one engine in `shared/`.

| Course | Folder | Levels |
| --- | --- | --- |
| 🍬 AI Engineer Saga | `ai-engineer/` | 39 levels in 12 worlds, 12 world certificates and a Graduate certificate |
| 🤖 Agentic AI Saga | `agentic-ai/` | 40 chapters in 10 parts, 10 part certificates and a verified final project |

Every level starts with a lesson, so learners understand the idea before they are tested on it:

1. **📖 Learn**: a few short explanation steps in a side panel (a bottom sheet on phones), each with an animated 3D diagram beside it whose captions narrate every move. The diagrams show agents, tools and data at work: tokens travelling along links, parts appearing, ✔/✘ marks.
2. **🎮 How the challenge works**: the goal, how to play that kind of level, and a first tip.
3. **✅ Quick check**: one multiple-choice question on a fresh scenario (no stars at stake). The challenge unlocks once it is answered, with a nudge to review the lesson after a wrong answer.

Learners can come back to the lesson during a level (📖 in the HUD, the pause menu, or after failing), and skip straight to the challenge once they have seen it. Levels without a written lesson show their idea and the how-to step.

Then the level itself works like a Candy Crush level:

- Each action costs a move. You earn ★★★ by finishing in the fewest moves (par) or, on some levels, by doing the job well (cost, mistakes, GPU runs).
- Running out of moves offers +5 moves, but that run can earn only one star.
- Finishing a level unlocks the next one on the map, and the 💡 button gives hints.
- After a win you see what you learned, a short snippet of real code (Python, YAML or a Dockerfile), and for some levels a hands-on lab to run on your own machine.

Progress is saved in the visitor's browser, and learners can **sign in** (👤 on the map) to save it to an account too, so it follows them to any device (see [Accounts](#accounts)). **Teacher mode** (⚙️ on the map) unlocks every level for demos and classes; it is only offered to teacher accounts. `#level-12` in the URL opens that level's lesson when it is unlocked.

## 🍬 AI Engineer Saga (`ai-engineer/`)

| World | Levels | Certificate |
| --- | --- | --- |
| 🏝️ Python Port | First Function · Big-O Ladder · 👑 FastAPI Endpoint | Python for AI Engineers |
| 🔷 Vector Valley | Vector Hop · Matrix Morph · 👑 Eigen Arrows | Linear Algebra for ML |
| ⛰️ Gradient Mountains | Roll to the Valley · The Ravine · 👑 Momentum Escape | Gradient Descent & Optimisation |
| 🎲 Probability Casino | Coin Detective · Entropy Jars · 👑 High-Roller Detective | Probability for AI |
| 🌲 Classic Forest | Draw the Line · Shepherd K-Means · Overfit Hill · 👑 Regularise! | Classical Machine Learning |
| 🧠 Neuron City | One Neuron · The Training Loop · XOR Gate · 👑 Feature Maps | Deep Learning Foundations |
| 🔦 Attention Tower | Tokenizer Crush · Embedding Galaxy · Attention Beams · 👑 Temperature Dial | Transformers & LLMs |
| 📚 Library of Retrieval | RAG Pipeline · Hybrid Search · 👑 Ghost Buster | Retrieval-Augmented Generation |
| 🤖 Agent Arena | The ReAct Loop · Tool Chest · 👑 Human in the Loop | AI Agents & Tool Use |
| ⚡ The Forge | LoRA Runes · Quantize to Fit · 👑 Batching Diner | Efficient Fine-Tuning & Serving |
| ☁️ Cloud Citadel | Dockerfile Stack · Autoscale Rush · 👑 Pod Rescue | Cloud Deployment for AI |
| 🛡️ Eval Fortress | Precision vs Recall · Injection Defense · 👑 Ship It | AI Evaluation & Safety |

**Certificates:** a world's certificate is earned when every level in it has at least ★ and its 👑 boss has ★★ or more; all twelve earn the **AI Engineer Saga Graduate** certificate. The 🎓 button on the map lists them, and each has a QR code and a check link to `ai-engineer/verify.html`. Sharing works as in the Agentic AI Saga (see [Sharing certificates](#sharing-certificates)).

## 🤖 Agentic AI Saga (`agentic-ai/`)

| Part | Chapters | Certificate |
| --- | --- | --- |
| 🧭 Agent Foundations | What Makes an AI Agent · From Chatbots to Agents · Inside the LLM Brain · 👑 Workflow or Agent? | Agent Foundations |
| ✍️ Prompt Workshop | System Prompts as Job Descriptions · Reasoning Before Acting · Structured Outputs · 👑 Prompt Debugging | Agent Prompt Designer |
| 🧰 Tool Forge | Function Calling Basics · Designing Good Tools · Handling Tool Results and Errors · 👑 The Tool-Use Loop | Tool-Use Builder |
| 🔌 MCP Harbour | Why MCP Exists · Hosts, Clients and Servers · Tools, Resources and Prompts · 👑 Build Your Own MCP Server | MCP Integrator |
| 🗺️ Planning Peaks | ReAct · Plan-and-Execute · Reflection and Self-Correction · 👑 Replanning Under Failure | Agent Planner |
| 🧠 Memory Vault | Managing the Context Window · Short-Term vs Long-Term Memory · Agentic RAG · 👑 A Personal Assistant With Memory | Memory Architect |
| 🤝 Multi-Agent Town | Orchestrator and Workers · Handoffs and Shared State · Debate, Voting and Review · 👑 When Not to Use Many Agents | Multi-Agent Coordinator |
| 💻 Action Towers | Coding Agents · Browser and Computer-Use Agents · Workflow Automation Agents · 👑 Sandboxing and Permissions | Action Agent Engineer |
| 🛡️ Safety Citadel | Prompt Injection and Data Exfiltration · Least Privilege and Human in the Loop · Evaluating Agents · 👑 Red-Team Your Agent | Agent Safety & Evals |
| 🚀 Production Launchpad | Observability and Tracing · Guardrails, Budgets and Fallbacks · Deploying Agents · 👑 Capstone: Ship a Support-Triage Agent | Agent in Production |

**Part certificates:** a part's certificate is earned when every chapter in it has at least ★ and its 👑 boss has ★★ or more. The 🎓 button on the map lists them. Each one can be shared (see [Sharing certificates](#sharing-certificates)), downloaded or added to a LinkedIn profile, and has a QR code and a check link to `agentic-ai/verify.html`. Like Cloud Island's certificates, they are generated in the learner's browser.

**Final project:** all ten certificates unlock `agentic-ai/project.html`. The learner builds a support-triage agent in a public GitHub repository, adds the starter files from `agentic-ai/project/starter/` and the workflow `agentic-ai/project/agentic-ai-verify.yml` (unchanged), and pushes. The workflow runs automated checks: the manifest, README sections, an MCP server, a human-approval function, at least 20 eval tasks, the evals themselves (70% pass rate, and every injection and approval task must pass), an example trace, a reflection and a demo link. It then publishes the score as a commit status.

The project page checks the repository from the browser with GitHub's public API, without signing in. The repository must be public, the workflow file must match the course's copy, and the workflow run on the latest commit must have passed. Then it issues the **Certified Agentic AI Engineer** certificate, whose ID covers the repository, commit and run. The check page re-confirms all of that live on GitHub. These checks show that the project has the required parts and that its own evals pass. They don't judge code quality, and they trust the evals the learner writes.

> If you change `agentic-ai-verify.yml`, every learner must copy the new version, and certificates issued with the old one fail the live re-check. Keep the old file alongside if you need both.

## Sharing certificates

Every course's certificates (Cloud Island's too) share the same way, so a learner's post reads “🎓 I got this certificate… Try for yours 👇” with the certificate and a link to the course:

- **Share on LinkedIn** copies a ready-made post (the learner can edit it first; **Copy post** copies it again) and opens LinkedIn's official share box for the post's link, where the learner pastes the post. LinkedIn doesn't let websites fill the text in. That link is the certificate's share link (`share.php`), whose Open Graph tags give LinkedIn the certificate's card: the certificate image with “Try for yours”, and the site's address under it. Anyone who clicks lands on the certificate's check page, with a button to play the course.
- **📤 Share…** (phones, and browsers that can share files) sends the certificate image and the post to the phone's share menu, so the LinkedIn app opens with the image attached and the text and link below it.
- **Add to profile** fills in LinkedIn's licence and certification form, with the check link as the credential URL.

The cards are images in `og/certs/`, drawn by `tools/make_share_cards.py` from each course's certificate list (it also writes `og/certs/certs.json`, which `share.php` reads). Run it again after adding or renaming a certificate, and use LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) to refresh a card LinkedIn has cached. `share.php` needs PHP, so cards only appear on the hosted site, not on a local static server.

## How the code is organised

| File | What it does |
| --- | --- |
| `shared/saga.js` | The saga engine: `startSaga(config)` runs the map, the level HUD, moves, stars, hints and popups |
| `shared/map.js` | The 3D saga map (scenery comes from each world's `prop`) |
| `shared/stage.js` | The 3D stage every level plays on (framing, clicks, effects) |
| `shared/lesson.js` | The lesson theatre: builds and animates a lesson's 3D diagram from plain data |
| `shared/kit.js` | Candy meshes, labels, arrows, tweens, particles and small helpers |
| `shared/progress.js` | Stars, settings and course data saved in the browser |
| `shared/saga.css` | The page, HUD, popups and the gold and green theme |
| `shared/engines/order.js` | The swap-into-order mechanic, used by both courses |
| `<course>/js/data.js` | The worlds and levels: goal, idea, what you learned, code snack, lab, hints and settings |
| `<course>/js/main.js` | Starts the saga with the course's data (and, for Agentic AI, its certificates) |
| `<course>/js/engines/*.js` | The course's own mechanics, loaded only when a level starts |
| `agentic-ai/js/lessons.js`, `lessons/part*.js` | The lessons read before each chapter, and how each kind of challenge is played |
| `shared/certs.js` | A saga's certificate list and certificate window, with the LinkedIn and phone share buttons |
| `<course>/js/certs.js`, `<course>/verify.html` | A course's certificates, their IDs, share links and post text, and the public check page |
| `agentic-ai/js/github.js`, `project.js` | The GitHub check and the final project page |

**Adding a level:** add an entry to the course's `LEVELS` that names an engine and its `params`, or write a new engine. An engine's default export receives `ctx` (stage, `ui` for the control dock, `move()`, `win()`, `fail()`, `goal()`, `status()`, `budget()`) and can return `{ update(dt) }`. Engines that can work out the fewest moves call `ctx.budget({ par, moves })` themselves.

**Writing a lesson:** pass `lessons` (keyed by level id) and `howTo` (keyed by engine) to `startSaga`. A lesson is `{ steps, check }`. Each step has a `title`, `text` (HTML), optional `terms`, `example` and `code`, and a `scene` for the 3D diagram: `nodes` (`id`, `label`, `icon`, `sub`, `at: [x, y]`, `color`, `shape`), `links` between them, optional `zones`, and a `flow` of beats (a token travelling `from`/`to`, `show`, `hide`, `pulse`, `mark`, `set`, `wait`), each with a `say` caption. The header of `shared/lesson.js` lists every option, and `agentic-ai/js/lessons/part1.js` is a worked example. Teach the principles the challenge tests with fresh examples rather than the challenge's own items, and end with a `check` question (`q`, `options`, `answer`, `why`).

Open a course with `?debug` to get `window.saga.start(i)` (play a level) and `window.saga.lesson(i)` (open its lesson) in the console for testing directly.

## Accounts

Signing in is optional: guests play exactly as before, with progress kept in the browser. A signed-in learner's stars and course data (certificates, the name on them, the final project) are saved to the database and merged with whatever is on the device, so stars never go down and nothing is lost when switching devices.

How it works:

- `api/index.php` (PHP 8.1+ and MySQL/MariaDB) handles sign-up, sign-in, sign-out, account deletion and saving progress. It creates its tables on first use (`api/schema.sql`).
- **Passwords** are stored only as `password_hash` hashes. Sign-in uses a random token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie; only a SHA-256 hash of the token is stored, and it expires after 30 days.
- **Requests** must be JSON with an `X-Requested-With: cloud-island` header and come from the same site, so other websites can't act for a signed-in learner.
- **Rate limits:** too many failed sign-ins (10 per IP or 5 per email in 15 minutes) or new accounts (5 per IP per hour) are refused. IP addresses are stored only as keyed hashes.
- **Teacher mode** is offered only to accounts whose email is listed under `teachers` in the config (or whose `role` is `teacher` in the `learners` table).
- `courses/shared/account.js` adds the 👤 chip and the sign-in popup. If the API isn't there (a plain static server), accounts simply stay hidden, and on `localhost` Teacher mode stays available for testing.

### Setting it up on Hostinger

1. **Make sure PHP is 8.1 or newer:** hPanel → Advanced → PHP Configuration.
2. **Create the config file outside the website folder.** In hPanel → File Manager, open the folder that *contains* `public_html` (for a domain it is `domains/<your-domain>/`). Upload `courses-config.php` there. The template is `api/config.example.php`: database host (`localhost`), name, user and password, a long random `secret`, and the teacher emails. The file must **not** be inside `public_html` and must **not** be committed to git (`.gitignore` blocks it).
3. **Push the code.** Git deploy copies `api/` with the rest of the site. The first request creates the tables.
4. **Check it:** open `https://<your-domain>/api/index.php?r=me`. It should answer `{"ok":true,"learner":null}`. A `503` says the config wasn't found or the database login is wrong.
5. **Sign up** on a course page with a teacher email: ⚙️ Settings will then show Teacher mode.
