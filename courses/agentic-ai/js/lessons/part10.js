// Lessons for 🚀 Part 10 · Production Launchpad: traces, guardrails, deployment and the capstone boss (format: shared/lesson.js).
export default {
  'tracing': {
    steps: [
      {
        title: 'A trace is the agent’s black box',
        text: `<p>In production, thousands of runs happen while you sleep. You can’t watch them, so you <b>record</b> them. A <b>trace</b> is the full record of one run.</p>
          <p>A trace is a tree of <b>spans</b>. The whole run is the parent span. Inside it, every LLM call and every tool call is a child span. Each span stores its start and end time, its tokens and cost, its inputs and outputs, and any error.</p>
          <p>It works like an aeroplane’s black box: when something goes wrong, you replay exactly what happened, step by step.</p>`,
        terms: [
          ['Trace', 'The record of one whole run, from the user’s request to the final reply.'],
          ['Span', 'One timed step inside a trace: an LLM call or a tool call.'],
          ['Waterfall', 'A view that draws each span as a bar on a timeline. Longer bar, longer wait.'],
        ],
        scene: {
          nodes: [
            { id: 'run', label: 'Trace: Goa trip', sub: 'parent span · 6.1 s', color: 'ink', at: [0, 2.6], w: 12 },
            { id: 'plan', label: '🧠 LLM: plan', sub: '0.8 s · 600 tok', color: 'gold', at: [-4.7, 1.1], w: 2.6, hidden: true },
            { id: 'trains', label: '🔧 search_trains', sub: '1.4 s · 1,100 tok', color: 'teal', at: [-1.9, -0.4], w: 3, hidden: true },
            { id: 'weather', label: '🔧 get_weather', sub: '0.6 s · 200 tok', color: 'blue', at: [0.9, -1.9], w: 2.6, hidden: true },
            { id: 'reply', label: '🧠 LLM: reply', sub: '3.3 s · 1,500 tok', color: 'gold', at: [4.1, -3.4], w: 3.8, hidden: true },
          ],
          flow: [
            { pulse: 'run', say: 'One user request becomes one <b>trace</b>: the parent span.' },
            { show: 'plan', say: 'Each LLM call is a child <b>span</b>, with its time and tokens.' },
            { show: 'trains', say: 'Each tool call is a span too.' },
            { show: ['weather', 'reply'], say: 'Spans sit along a timeline: a <b>waterfall</b>. Longer bar, longer wait.' },
            { set: 'trains', sub: 'in: Pune → Goa, Fri', say: 'Open a span to see exactly what went in…' },
            { set: 'trains', sub: 'out: 6 trains found', say: '…and what came out, plus any error.' },
            { pulse: ['plan', 'trains', 'weather', 'reply'], say: 'Later, you can replay any run step by step, like a black box.' },
          ],
        },
      },
      {
        title: 'Watch one: why is it slow?',
        text: `<p>Users say Priya’s college-advice agent is slow. Open the trace of a slow run and read it like a detective:</p>
          <ol>
            <li><b>Name the symptom</b>: slow. So the number to read is <b>time</b>.</li>
            <li><b>Find the biggest one</b>: <code>check_fees</code> takes 7.6 of the 11 seconds. That’s the bottleneck.</li>
            <li><b>Read its inputs and outputs</b> to learn why: every run fetches the same fees from a slow website, though they change once a year.</li>
            <li><b>Fix it and trace again</b>: cache the fees. The run drops to about 3.5 s.</li>
          </ol>
          <p>Notice that the slow step used only 300 tokens. Slow and expensive are different questions.</p>`,
        scene: {
          nodes: [
            { id: 'run', label: 'Trace: one run', sub: '11.0 s · 3,100 tok', color: 'ink', at: [0, 2.6], w: 13 },
            { id: 'plan', label: '🧠 LLM: plan', sub: '0.7 s · 500 tok', color: 'gold', at: [-5.2, 1.1], w: 2.6 },
            { id: 'courses', label: '🔧 search_courses', sub: '0.9 s · 1,400 tok', color: 'teal', at: [-2.5, -0.4], w: 2.8 },
            { id: 'fees', label: '🔧 check_fees', sub: '7.6 s · 300 tok', color: 'orange', at: [1.6, -1.9], w: 5.4 },
            { id: 'answer', label: '🧠 LLM: answer', sub: '1.8 s · 900 tok', color: 'gold', at: [5.3, -3.4], w: 2.4 },
          ],
          flow: [
            { pulse: 'run', say: 'Symptom: <b>slow</b>. This run took 11 seconds.' },
            { pulse: ['plan', 'courses', 'fees', 'answer'], say: 'So read the <b>time</b> and compare the bars.' },
            { pulse: 'fees', say: 'check_fees eats 7.6 of the 11 seconds.' },
            { mark: 'fees', ok: false, say: 'That’s the bottleneck, though it used only 300 tokens.' },
            { set: 'fees', sub: 'in: same fees, again', say: 'Its inputs: the same fees, fetched from a slow site every run.' },
            { set: 'fees', sub: 'cached: 0.1 s', say: 'Fix: cache the fees. They change once a year.' },
            { set: 'run', sub: 'after fix: 3.5 s', say: 'Trace again: the whole run now takes about 3.5 s.' },
            { mark: 'run', ok: true },
          ],
        },
      },
      {
        title: 'Match the symptom to the clue',
        text: `<p>A trace is full of numbers. The trick is to read the <b>one that matches the complaint</b>:</p>
          <ul>
            <li><b>Slow</b> → time. The longest bar is your suspect.</li>
            <li><b>Expensive</b> → tokens, not time. Tokens are what you pay for. Many small calls can cost more than one big one, so add them up.</li>
            <li><b>No answer</b> → the error or timeout just before the run ended. The “run ended” line is the symptom; the step before it is the cause.</li>
            <li><b>Wrong answer or looping</b> → read inputs and outputs. Find the first step that drifts from the goal, or the same call repeating.</li>
          </ul>`,
        example: '<p>An order bot’s trace: <code>search_menu</code> ✔, <code>LLM: pick dish</code> ✔, <code>place_order → error 500</code>, then nothing. The culprit is <code>place_order</code>: it failed, nothing caught the error, and the user got silence.</p>',
        scene: {
          nodes: [
            { id: 'q', label: 'What’s the\nsymptom?', icon: '🩺', color: 'white', at: [0, 0], w: 3.2, h: 1.5 },
            { id: 'slow', label: 'Slow', sub: '→ longest bar', icon: '🐢', color: 'teal', at: [-5, 2] },
            { id: 'cost', label: 'Costly', sub: '→ most tokens', icon: '💸', color: 'gold', at: [5, 2] },
            { id: 'broken', label: 'No answer', sub: '→ error before end', icon: '💥', color: 'red', at: [-5, -2] },
            { id: 'wrong', label: 'Wrong or looping', sub: '→ read in and out', icon: '🔁', color: 'blue', at: [5, -2] },
          ],
          links: [{ from: 'q', to: 'slow' }, { from: 'q', to: 'cost' }, { from: 'q', to: 'broken' }, { from: 'q', to: 'wrong' }],
          flow: [
            { pulse: 'q', say: 'First, name the complaint. Then read the matching clue.' },
            { from: 'q', to: 'slow', token: '⏱️', say: 'Slow? Read the <b>time</b>. The longest bar is the suspect.' },
            { from: 'q', to: 'cost', token: '🪙', say: 'Costly? Read <b>tokens</b>, not time. Add up repeated calls.' },
            { from: 'q', to: 'broken', token: '💥', say: 'No answer? Find the error or timeout just <b>before</b> the run ended.' },
            { from: 'q', to: 'wrong', token: '🔍', say: 'Wrong answer or a loop? Read each span’s inputs and outputs.' },
          ],
        },
      },
    ],
    check: {
      q: 'A homework-help agent suddenly costs twice as much to run. A typical trace: plan (0.5 s, 400 tokens), search_notes (6 s, 300 tokens), LLM: answer (2 s, 38,000 tokens). Which span do you investigate first?',
      options: [
        'search_notes, because it has the longest bar',
        'LLM: answer, because it uses by far the most tokens',
        'plan, because problems usually start at the first step',
        'None of them: the provider sets the price, not the trace',
      ],
      answer: 1,
      why: 'Cost follows tokens, not time: the longest bar explains slowness, but the biggest token count explains the bill. Here the answer step is probably reading far too much text.',
    },
  },

  'guardrails': {
    steps: [
      {
        title: 'Agents need limits',
        text: `<p>An agent chooses its own next step, so nothing in the loop says “stop”. If a tool keeps failing, it may retry forever, and <b>every turn costs time and money</b>.</p>
          <p><b>Guardrails</b> are hard limits checked on every turn: a <b>step limit</b>, a <b>timeout</b> and a <b>spending budget</b>. When one trips, the run stops, and a <b>fallback message</b> tells the user what happened and what was found so far.</p>
          <p>It’s like sending your cousin to the market with ₹500, five shops at most, home by 7 pm, and one rule: “if you can’t find it, call me and tell me what you did get.”</p>`,
        terms: [
          ['Step limit', 'The most turns of the loop one run may take.'],
          ['Timeout', 'The most seconds one run may last, by the clock.'],
          ['Budget', 'The most money one run may spend on model and tool calls.'],
        ],
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent loop', sub: 'step 1 · $0.05', icon: '🔁', color: 'green', at: [-4.4, 0] },
            { id: 'steps', label: 'Step limit', sub: 'max 25 turns', icon: '🔢', color: 'teal', at: [0, 2.4], hidden: true },
            { id: 'time', label: 'Timeout', sub: 'max 90 s', icon: '⏱️', color: 'blue', at: [0, 0], hidden: true },
            { id: 'budget', label: 'Budget', sub: 'max $0.80', icon: '💰', color: 'gold', at: [0, -2.4], hidden: true },
            { id: 'fallback', label: 'Fallback', sub: 'a helpful message', icon: '💬', color: 'mint', at: [4.4, 0] },
            { id: 'user', label: '🙋 User', color: 'white', at: [4.4, -2.4] },
          ],
          links: [
            { from: 'agent', to: 'steps' }, { from: 'agent', to: 'time' }, { from: 'agent', to: 'budget' },
            { from: 'steps', to: 'fallback' }, { from: 'time', to: 'fallback' }, { from: 'budget', to: 'fallback' },
            { from: 'fallback', to: 'user' },
          ],
          flow: [
            { set: 'agent', sub: 'step 5 · $0.25', say: 'Every turn of the loop costs time and money.' },
            { set: 'agent', sub: 'step 25 · retrying', say: 'A tool keeps failing, so the agent keeps retrying…' },
            { set: 'agent', sub: 'step 90 · $4.50', say: '…and nothing in the loop says “stop”. The bill keeps climbing.' },
            { show: ['steps', 'time', 'budget'], say: 'Add <b>guardrails</b>: limits on steps, seconds and dollars, checked every turn.' },
            { set: 'agent', sub: 'step 16 · $0.80', say: 'Replay: by step 16 the spend reaches the $0.80 budget…' },
            { from: 'agent', to: 'budget', token: '💸', say: '…so the <b>budget</b> trips first, and the run stops there.' },
            { from: 'budget', to: 'fallback', token: '🛑' },
            { from: 'fallback', to: 'user', token: '💬', say: 'A <b>fallback</b> tells the user what happened and what was found.' },
            { mark: 'user', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: limits from real runs',
        text: `<p>Never guess limits. Read them off your <b>traces</b>.</p>
          <ol>
            <li><b>Floor:</b> find your longest <i>normal</i> run, in steps, seconds and dollars. Every limit must sit above it, or real work gets cut off.</li>
            <li><b>Ceiling:</b> decide the most a runaway may cost you, in time and money.</li>
            <li><b>Pick inside that window</b>, a little above the floor, for headroom on a slow day.</li>
            <li><b>Test a runaway:</b> work out when each limit would trip. The first to trip stops it, and that point must be under your ceiling.</li>
          </ol>`,
        example: '<p>Arun’s invoice agent: longest normal run 7 steps, 30 s, $0.20; runaways must stop within 90 s and $0.50. He picks 12 steps, 45 s and $0.30. A runaway retrying every 2 s at $0.05 a step hits the budget after 6 steps: $0.30 and 12 s. Without that budget, the step limit would let it reach $0.60, over the ceiling.</p>',
        scene: {
          nodes: [
            { id: 'traces', label: 'Traces', sub: '200 normal runs', icon: '📊', color: 'teal', shape: 'db', at: [-4.8, 1.3] },
            { id: 'ceiling', label: 'Runaway ceiling', sub: '90 s · $0.50', icon: '🚧', color: 'orange', at: [-4.8, -1.6], w: 2.9 },
            { id: 'limits', label: 'Your limits', sub: '? · ? · ?', icon: '🎚️', color: 'gold', at: [0, 0], w: 3.2 },
            { id: 'normal', label: 'Normal tasks', sub: 'must finish', icon: '✅', color: 'green', at: [4.8, 1.3] },
            { id: 'runaway', label: 'Runaway test', sub: '2 s · $0.05/step', icon: '🔁', color: 'red', at: [4.8, -1.6], w: 2.9 },
          ],
          links: [
            { from: 'traces', to: 'limits' }, { from: 'ceiling', to: 'limits' },
            { from: 'limits', to: 'normal' }, { from: 'limits', to: 'runaway' },
          ],
          flow: [
            { from: 'traces', to: 'limits', token: '📏', say: 'Floor: the longest normal run took 7 steps, 30 s and $0.20.' },
            { from: 'ceiling', to: 'limits', token: '🚧', say: 'Ceiling: a runaway must stop within 90 s and $0.50.' },
            { set: 'limits', sub: '12 · 45 s · $0.30', say: 'Pick inside the window, a little above the floor.' },
            { from: 'limits', to: 'normal', token: '✅', say: 'Every normal task finishes, with room for a slow day.' },
            { mark: 'normal', ok: true },
            { from: 'limits', to: 'runaway', token: '🔁', say: 'Now test a runaway: a step every 2 s, $0.05 each.' },
            { set: 'runaway', sub: 'stopped: $0.30, 12 s', say: 'The budget trips first: stopped at $0.30 after 12 s.' },
            { mark: 'runaway', ok: true, say: 'Under the ceiling on both counts. These limits pass.' },
          ],
        },
      },
      {
        title: 'Each runaway needs its own guard',
        text: `<p>Runaways come in two shapes, and a different limit catches each:</p>
          <ul>
            <li><b>Fast and pricey</b>: quick steps, costly calls. Money burns before the clock moves much, so the <b>budget</b> stops it.</li>
            <li><b>Slow and cheap</b>: each step waits ages on a frozen tool but costs a cent. The budget won’t trip for hours, so the <b>timeout</b> stops it.</li>
          </ul>
          <p>The step limit is a backstop, but the damage it allows depends on how slow or pricey each step is. Common mistakes: limits below your longest normal run (real work fails), limits left at ∞ (runaways roam), and no fallback, so a stopped run ends in silence.</p>`,
        scene: {
          nodes: [
            { id: 'fast', label: 'Fast pricey loop', sub: '1 s · $0.10/step', icon: '🐇', color: 'red', at: [-4.6, 1.3], w: 2.9 },
            { id: 'slow', label: 'Frozen API', sub: '30 s · $0.01/step', icon: '🐢', color: 'orange', at: [-4.6, -1.7], w: 2.9 },
            { id: 'budget', label: 'Budget: $2', icon: '💰', color: 'gold', at: [0.4, 1.3] },
            { id: 'timeout', label: 'Timeout: 90 s', icon: '⏱️', color: 'blue', at: [0.4, -1.7] },
            { id: 'fallback', label: 'Fallback', sub: 'here’s what I found', icon: '💬', color: 'mint', at: [4.9, -0.2], w: 2.7 },
          ],
          links: [
            { from: 'fast', to: 'budget' }, { from: 'slow', to: 'timeout' },
            { from: 'budget', to: 'fallback' }, { from: 'timeout', to: 'fallback' },
          ],
          flow: [
            { pulse: 'fast', say: 'Runaway 1: quick steps, pricey calls. Money burns fast.' },
            { from: 'fast', to: 'timeout', token: '⏱️', say: 'A 90 s timeout would let it spend $9 first.' },
            { from: 'fast', to: 'budget', token: '💰', say: 'The <b>budget</b> stops it at $2, after just 20 seconds.' },
            { mark: 'fast', ok: true },
            { pulse: 'slow', say: 'Runaway 2: each step waits 30 s, but costs only a cent.' },
            { from: 'slow', to: 'budget', token: '💰', say: 'A $2 budget would take 100 minutes to trip.' },
            { from: 'slow', to: 'timeout', token: '⏱️', say: 'The <b>timeout</b> stops it after 90 seconds.' },
            { mark: 'slow', ok: true },
            { from: 'budget', to: 'fallback', token: '💬', say: 'Either way, the user gets a fallback message, not silence.' },
          ],
        },
      },
    ],
    check: {
      q: 'Traces show your agent’s longest normal run takes 10 steps, 40 s and $0.30. Your rule: a runaway must be stopped within 90 s and $0.80. Which limits fit best?',
      options: [
        '10 steps, 40 s and $0.30: exactly the longest run',
        '15 steps, 55 s and $0.45, with a fallback message',
        '200 steps, 10 minutes and $5, with a fallback message',
        'No limits, just a friendly fallback message',
      ],
      answer: 1,
      why: 'Limits belong between the longest normal run (plus a little headroom) and your runaway ceiling. Exact-fit limits cut off real tasks on a slow day, loose ones let runaways do damage, and a fallback only helps once a limit actually stops the run.',
    },
  },

  'deploy': {
    steps: [
      {
        title: 'Long jobs go in a queue',
        text: `<p>A web request should finish in seconds. Proxies, load balancers and browsers often give up on a request that hangs for a minute or more. But an agent task can take <b>minutes</b>.</p>
          <p>So the web service doesn’t keep the user waiting on the line. It puts the task in a <b>queue</b> and replies at once with a <b>job id</b>. A separate <b>worker</b> picks the job up and runs the agent. When it finishes, the user is told: by email, a push message, or a page that checks the job’s status.</p>
          <p>It’s the token system at a busy dosa counter: you order, get a number and step aside until it’s called.</p>`,
        terms: [
          ['Queue', 'A waiting line of jobs, stored safely until a worker is free.'],
          ['Worker', 'A background process that takes jobs from the queue and runs them.'],
          ['Job id', 'A ticket number for checking on a task later.'],
        ],
        scene: {
          nodes: [
            { id: 'user', label: 'User', sub: 'wants a report', icon: '🙋', color: 'white', at: [-5.6, 0] },
            { id: 'api', label: 'Web API', sub: 'replies at once', icon: '🌐', color: 'blue', at: [-2, 0] },
            { id: 'queue', label: 'Queue', sub: 'empty', icon: '📥', color: 'gold', shape: 'db', at: [1.6, 0] },
            { id: 'worker', label: 'Worker', sub: 'idle', icon: '🤖', color: 'green', at: [5.2, 0] },
          ],
          links: [
            { from: 'user', to: 'api', two: true },
            { from: 'api', to: 'queue' },
            { from: 'queue', to: 'worker' },
            { from: 'worker', to: 'user', bend: 0.45 },
          ],
          flow: [
            { from: 'user', to: 'api', token: '📝', say: 'Arun asks for a market report. It will take about 4 minutes.' },
            { from: 'api', to: 'queue', token: '📥', say: 'The API drops the job into the queue…' },
            { set: 'queue', sub: 'job #42 waiting' },
            { from: 'api', to: 'user', token: '🎟️', say: '…and replies at once: “Job #42 queued.” Nothing left hanging.' },
            { from: 'queue', to: 'worker', token: '⚙️', say: 'A worker picks up job #42 and runs the agent.' },
            { set: 'queue', sub: 'empty' },
            { set: 'worker', sub: 'working… 4 min', say: 'Minutes pass. Arun is free to do other things.' },
            { from: 'worker', to: 'user', token: '🔔', say: 'Done! Arun gets a notification, and the report is ready.' },
            { mark: 'user', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: a safe retry',
        text: `<p>In production, calls fail all the time: a timeout, a busy server, a “too many requests” error. Retrying is usually right, but <b>how</b> you retry matters.</p>
          <ul>
            <li><b>Back off.</b> Wait before retrying, and longer each time: 1 s, then 2 s, then 4 s. Instant retries pile onto a service that is already struggling.</li>
            <li><b>Send an idempotency key</b> with every action. It’s a unique id for that one action. If the same key arrives twice, the service knows it’s a repeat and returns the first result instead of acting again.</li>
          </ul>
          <p>Press a lift button five times and one lift still comes. That’s idempotent.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'book cab: ₹350', icon: '🤖', color: 'green', at: [-4.8, 0.6] },
            { id: 'api', label: 'Payments API', sub: 'checks the key', icon: '💳', color: 'blue', at: [0, 0.6], w: 2.8 },
            { id: 'ledger', label: 'Ledger', sub: 'charges: 0', icon: '📒', color: 'gold', shape: 'db', at: [4.8, 0.6] },
            { id: 'rule', label: 'Same key = same result', shape: 'note', at: [0, -1.9], w: 4.6, hidden: true },
          ],
          links: [
            { from: 'agent', to: 'api', two: true },
            { from: 'api', to: 'ledger' },
          ],
          flow: [
            { from: 'agent', to: 'api', token: '💳', say: 'Charge ₹350, sent with idempotency key <b>ride-981</b>.' },
            { from: 'api', to: 'ledger', token: '💰', say: 'The payment goes through…' },
            { set: 'ledger', sub: 'charges: 1' },
            { from: 'api', to: 'agent', token: '❌', color: 'red', say: '…but the reply is lost on the way back. Timeout!' },
            { set: 'agent', sub: 'waiting 1 s…', say: 'Back off: wait a moment first, and longer after each failure.' },
            { from: 'agent', to: 'api', token: '🔁', say: 'Retry, with the <b>same</b> key.' },
            { show: 'rule', say: 'The API has seen ride-981 already, so it doesn’t charge again.' },
            { from: 'api', to: 'agent', token: '✅', color: 'green', say: 'It returns the first result: paid, once.' },
            { mark: 'ledger', ok: true, say: 'Charges: still 1. That retry was safe.' },
          ],
        },
      },
      {
        title: 'Secrets, logs and traffic',
        text: `<p>Three more habits prevent most agent outages:</p>
          <ul>
            <li><b>🔑 Secrets</b> live in a <b>secret manager</b> and are injected at runtime, for example as environment variables when the service starts. Code gets copied, shared and pushed to GitHub, so a key written in it will leak.</li>
            <li><b>📝 Logs and traces</b> are essential, but customers type names, phone numbers and addresses. <b>Redact</b> personal data before anything is stored.</li>
            <li><b>🚦 Concurrency caps</b> limit how many runs each user, and the whole service, can have going at once. That keeps you under your model provider’s <b>rate limits</b>, and one busy script can’t starve everyone else.</li>
          </ul>
          <p>Two bonus habits: version your prompts like code, and roll changes out to a few users first.</p>`,
        example: '<p>Logged as typed: <i>“Refund for Meera Iyer, 98220 00000”</i>. Logged after redaction: <i>“Refund for [NAME], [PHONE]”</i>. The trace still shows what happened, without the personal data.</p>',
        scene: {
          nodes: [
            { id: 'vault', label: 'Secret manager', icon: '🔐', color: 'purple', shape: 'db', at: [-4.8, 1.6], w: 2.8 },
            { id: 'svc', label: 'Agent service', sub: 'no keys in code', icon: '🤖', color: 'green', at: [0, 0], w: 2.8 },
            { id: 'logs', label: 'Trace store', sub: 'personal data hidden', icon: '📝', color: 'teal', shape: 'db', at: [4.8, 1.6], w: 2.8 },
            { id: 'users', label: 'Users', sub: '500 at once', icon: '👥', color: 'white', at: [-4.8, -2.8] },
            { id: 'gate', label: '🚦 Concurrency cap', sub: '20 at a time', color: 'orange', at: [0, -2.8], w: 3.2 },
            { id: 'llm', label: 'LLM provider', sub: 'rate limit', icon: '🧠', color: 'gold', at: [4.8, -2.8] },
          ],
          links: [
            { from: 'vault', to: 'svc' }, { from: 'svc', to: 'logs' },
            { from: 'users', to: 'gate' }, { from: 'gate', to: 'svc' }, { from: 'svc', to: 'llm' },
          ],
          flow: [
            { from: 'vault', to: 'svc', token: '🔑', say: 'At start-up, the API key is injected from the secret manager.' },
            { from: 'svc', to: 'logs', token: '📝', say: 'Every run is traced, with names and numbers redacted first.' },
            { from: 'users', to: 'gate', token: '👥', say: 'A burst: 500 requests arrive at once.' },
            { set: 'gate', sub: '20 run · 480 wait', say: 'The cap lets 20 run; the rest wait their turn.' },
            { from: 'gate', to: 'svc', token: '▶️' },
            { from: 'svc', to: 'llm', token: '🧠', say: 'Model calls stay under the provider’s rate limit. No wall of errors.' },
            { mark: 'llm', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'Priya’s agent works on her laptop, with the model API key pasted into agent.py. She’s about to push the code to GitHub and deploy it. What should she do with the key?',
      options: [
        'Leave it in agent.py, but make the GitHub repo private',
        'Move it to a secret manager and have the service read it at runtime',
        'Keep it in the code, but scramble it with base64 first',
        'Paste it into the system prompt so the agent always has it',
      ],
      answer: 1,
      why: 'Private repos still get copied and leaked, base64 is easy to undo, and a key in a prompt can leak in a reply. A secret manager keeps the key out of code and prompts entirely.',
    },
  },

  'capstone': {
    steps: [
      {
        title: 'Each tool needs an earlier one',
        text: `<p>Your boss challenge: plan a support agent’s whole run, tool by tool, before you press Run. It uses ideas from the whole course at once.</p>
          <p>The key idea is <b>dependency</b>. Most tools need something an earlier tool produced. You can’t write an answer before you know it, and you can’t look it up before you know the question. It’s like making chai: water, then leaves, then milk, then strain. Swap two steps and it fails.</p>
          <p>For each tool, ask: <b>what does it need, and which earlier step gives me that?</b></p>`,
        terms: [
          ['Dependency', 'A tool that needs another tool’s output must come after it.'],
          ['Grounding', 'Answering from a trusted source you looked up, not from memory.'],
          ['Approval gate', 'A human’s yes, required before an action other people will see.'],
        ],
        scene: {
          nodes: [
            { id: 'read', label: 'read_message', sub: 'gives: question', icon: '📩', color: 'blue', at: [-4.6, 0.7], w: 3 },
            { id: 'search', label: 'search_notices', sub: 'needs: question', icon: '📚', color: 'teal', at: [0, 0.7], w: 3 },
            { id: 'draft', label: 'draft_post', sub: 'needs: facts', icon: '📝', color: 'green', at: [4.6, 0.7], w: 3 },
            { id: 'rule', label: 'Put each tool after its input', shape: 'note', at: [0, -1.9], w: 5.4, hidden: true },
          ],
          links: [{ from: 'read', to: 'search' }, { from: 'search', to: 'draft' }],
          flow: [
            { set: 'draft', sub: 'no facts yet ✘', say: 'Draft first? draft_post needs facts, and it has none yet.' },
            { from: 'read', to: 'search', token: '❓', say: 'So read the message first. It gives the <b>question</b>.' },
            { set: 'search', sub: 'has: question ✔' },
            { from: 'search', to: 'draft', token: '📄', say: 'The search needs that question, and gives back the <b>facts</b>.' },
            { set: 'draft', sub: 'has: facts ✔', say: 'Now draft_post has everything it needs.' },
            { mark: 'draft', ok: true },
            { show: 'rule', say: 'Rule: each tool goes after the step that gives its input.' },
          ],
        },
      },
      {
        title: 'Trusted source, counted cost',
        text: `<p>When the tool shelf offers two ways to find an answer, prefer your <b>own knowledge base</b>. It holds your product’s real, current answers. A general <b>web search</b> brings back long pages of other people’s guesses, often years old, and long pages cost lots of tokens.</p>
          <p>Then <b>count the cost</b>. Every tool call uses tokens, and the whole run must fit the budget. Add up the plan <i>before</i> you run it: one heavy tool can blow the budget on its own.</p>
          <p>This is retrieval from Part 6 at work: answers come from sources you trust, not from memory or a lucky search.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'budget: 150 tok', icon: '🤖', color: 'green', at: [-4.8, 0] },
            { id: 'kb', label: 'School notices', sub: '45 tok · official', icon: '📚', color: 'teal', shape: 'db', at: [0.2, 1.8], w: 2.8 },
            { id: 'web', label: 'web_search', sub: '300 tok · old posts', icon: '🔎', color: 'grey', at: [0.2, -1.9], w: 2.8 },
            { id: 'answer', label: 'Grounded answer', sub: 'fits the budget', icon: '✅', color: 'green', at: [5, 0], w: 2.9 },
          ],
          links: [
            { from: 'agent', to: 'kb', two: true },
            { from: 'agent', to: 'web', two: true },
            { from: 'agent', to: 'answer' },
          ],
          flow: [
            { pulse: 'agent', say: 'Every tool has a token price. The whole run must fit 150.' },
            { from: 'agent', to: 'web', token: '🔎', say: 'Option A: web_search. 300 tokens on its own…' },
            { from: 'web', to: 'agent', token: '📰', color: 'red', say: '…and back come old forum posts, not the school’s real dates.' },
            { mark: 'web', ok: false, say: 'Over budget and unreliable. Off the plan.' },
            { from: 'agent', to: 'kb', token: '📚', say: 'Option B: the school’s own notices. Just 45 tokens.' },
            { from: 'kb', to: 'agent', token: '📄', color: 'green', say: 'Back comes the official, current exam date.' },
            { from: 'agent', to: 'answer', token: '✅', say: 'The answer rests on a trusted source, and the run fits.' },
            { mark: 'answer', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: a full, safe run',
        text: `<p>Goal: a parent asks in the class group chat when the maths exam is. The school’s rule: a teacher approves every post. Budget: 150 tokens.</p>
          <p>Plan: <code>read_message</code> → <code>search_notices</code> → <code>draft_post</code> → <code>ask_teacher</code> → <code>post_to_group</code>. Total: 135 tokens.</p>
          <p>Three traps this plan avoids:</p>
          <ul>
            <li><b>Posting before approval.</b> Approval needs a draft to look at, and the post needs the approval. So it sits after the draft and before the post.</li>
            <li><b>Destructive tools.</b> <code>delete_message</code> is on the shelf, but it has no place in the plan.</li>
            <li><b>Stopping early.</b> A plan that ends at the draft hasn’t done the job.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'read', label: 'read_message', sub: '25 tok', icon: '📩', color: 'blue', at: [-4.6, 1.5], w: 3 },
            { id: 'search', label: 'search_notices', sub: '45 tok', icon: '📚', color: 'teal', at: [0, 1.5], w: 3 },
            { id: 'draft', label: 'draft_post', sub: '35 tok', icon: '📝', color: 'green', at: [4.6, 1.5], w: 3 },
            { id: 'ask', label: '🙋 ask_teacher', sub: '10 tok', color: 'yellow', at: [4.6, -1.6], w: 3 },
            { id: 'post', label: '📣 post_to_group', sub: '20 tok', color: 'orange', at: [0, -1.6], w: 3 },
            { id: 'del', label: '🗑️ delete_message', sub: 'not in the plan', color: 'red', at: [-4.6, -1.6], w: 3 },
          ],
          links: [
            { from: 'read', to: 'search' }, { from: 'search', to: 'draft' },
            { from: 'draft', to: 'ask' }, { from: 'ask', to: 'post' },
          ],
          flow: [
            { pulse: 'read', say: 'A parent asks: “When is the maths exam?” First, read the message.' },
            { from: 'read', to: 'search', token: '❓', say: 'The question goes to the school’s own notices…' },
            { from: 'search', to: 'draft', token: '📄', say: '…the official date comes back, and the agent drafts a post.' },
            { from: 'draft', to: 'ask', token: '📝', say: 'A teacher sees the draft before anyone else does.' },
            { from: 'ask', to: 'post', token: '👍', say: 'The teacher says yes. Only now does the agent post.' },
            { mark: 'post', ok: true, say: 'Done: 135 of 150 tokens, and every step had its input.' },
            { mark: 'del', ok: false, say: 'delete_message never entered the plan. Destructive tools stay out.' },
          ],
        },
      },
      {
        title: 'The whole course in one agent',
        text: `<p>Look at what one small support agent needs. It runs the <b>agent loop</b>, steered by a clear <b>system prompt</b>. It calls well-described <b>tools</b>, perhaps through <b>MCP</b>. It <b>plans</b> its steps and answers from <b>retrieved knowledge</b>, not memory.</p>
          <p>It stays a <b>single agent</b>, because the task doesn’t need a team. It treats tickets as <b>data, not orders</b>, holds only the tools it needs, and asks a human before sending. <b>Evals</b> test it before release; <b>traces</b>, <b>limits</b> and a <b>queue</b> keep it healthy in production.</p>
          <p>Win this boss, then build it for real: your final project is checked automatically on GitHub.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Your agent', sub: 'support triage', icon: '🤖', color: 'gold', at: [0, 0], w: 2.6 },
            { id: 'p1', label: 'Loop + prompts', sub: 'Parts 1–2', icon: '🔁', color: 'green', at: [-2.8, 2.6] },
            { id: 'p2', label: 'Tools + MCP', sub: 'Parts 3–4', icon: '🧰', color: 'teal', at: [2.8, 2.6] },
            { id: 'p3', label: 'Plans + memory', sub: 'Parts 5–6', icon: '🗺️', color: 'blue', at: [5.4, 0] },
            { id: 'p4', label: 'Teams + action', sub: 'Parts 7–8', icon: '🤝', color: 'purple', at: [2.8, -2.6] },
            { id: 'p5', label: 'Safety + evals', sub: 'Part 9', icon: '🛡️', color: 'mint', at: [-2.8, -2.6] },
            { id: 'p6', label: 'Traces + limits', sub: 'Part 10', icon: '🚀', color: 'orange', at: [-5.4, 0] },
          ],
          links: [
            { from: 'p1', to: 'agent' }, { from: 'p2', to: 'agent' }, { from: 'p3', to: 'agent' },
            { from: 'p4', to: 'agent' }, { from: 'p5', to: 'agent' }, { from: 'p6', to: 'agent' },
          ],
          flow: [
            { from: 'p1', to: 'agent', token: '🔁', say: 'Parts 1–2: an agent loop, steered by a clear system prompt.' },
            { from: 'p2', to: 'agent', token: '🧰', say: 'Parts 3–4: well-described tools, plugged in through MCP.' },
            { from: 'p3', to: 'agent', token: '🗺️', say: 'Parts 5–6: a plan, and answers retrieved from the knowledge base.' },
            { from: 'p4', to: 'agent', token: '🤝', say: 'Parts 7–8: one agent is enough here, acting only through safe tools.' },
            { from: 'p5', to: 'agent', token: '🛡️', say: 'Part 9: tickets are data, not orders. Evals before release.' },
            { from: 'p6', to: 'agent', token: '🚀', say: 'Part 10: traced, capped and deployed behind a queue.' },
            { mark: 'agent', ok: true, say: 'That’s a production agent. Next: build it for real.' },
          ],
        },
      },
    ],
    check: {
      q: 'A clinic agent moves Arun’s appointment and texts him the new time. Staff must approve every text. Where does ask_staff belong in the plan?',
      options: [
        'At the very start, before reading the request',
        'Right after draft_sms and before send_sms',
        'After send_sms, to confirm the text went out',
        'Nowhere: if the draft looks fine, approval just slows things down',
      ],
      answer: 1,
      why: 'A person can only approve something that exists, and approval only protects anyone if it happens before the action. So: after the draft, before the send.',
    },
  },
};
