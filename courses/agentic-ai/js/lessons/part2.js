// Lessons for ✍️ Part 2 · Prompt Workshop. Each chapter's lesson is read before its challenge:
// steps of explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// The think-before-acting scratchpad, shared by two reason-first steps.
const SCRATCHPAD = [
  { id: 'goal', label: 'Goal', sub: 'what is done?', icon: '🎯', color: 'gold', at: [-6.4, 0], w: 2.4 },
  { id: 'known', label: 'Known', sub: 'facts in hand', icon: '📋', color: 'teal', at: [-3.2, 0], w: 2.4 },
  { id: 'missing', label: 'Missing', sub: 'the gap', icon: '🕳️', color: 'purple', at: [0, 0], w: 2.4 },
  { id: 'act', label: 'Next action', sub: 'one tool call', icon: '🔧', color: 'green', at: [3.2, 0], w: 2.4 },
  { id: 'check', label: 'Check', sub: 'vs the goal', icon: '🔍', color: 'blue', at: [6.4, 0], w: 2.4 },
];
const SCRATCHPAD_LINKS = [
  { from: 'goal', to: 'known' },
  { from: 'known', to: 'missing' },
  { from: 'missing', to: 'act' },
  { from: 'act', to: 'check', two: true },
];

export default {
  'system-prompt': {
    steps: [
      {
        title: 'A job description for the model',
        text: `<p>A <b>system prompt</b> sits above the conversation. The model reads it before any user message, on every request. It works like a job description for a new hire.</p>
          <p>If Priya joins a clinic’s front desk, you wouldn’t just say “be helpful”. You’d tell her five things:</p>
          <ul>
            <li><b>Role</b>: who she is, and for which business.</li>
            <li><b>Goal</b>: what a finished job looks like.</li>
            <li><b>Rules</b>: what she must never do.</li>
            <li><b>Tools</b>: which system to check, and when.</li>
            <li><b>Format</b>: how to reply to people.</li>
          </ul>
          <p>An agent needs the same five, written down.</p>`,
        terms: [
          ['System prompt', 'Instructions your app sends with every request, separate from the user’s messages.'],
          ['Rule', 'A limit the agent must respect, written so clearly you could check it in a log.'],
        ],
        scene: {
          zones: [{ label: 'system prompt', at: [-3.2, 0.2], w: 5, h: 8, color: 'gold' }],
          nodes: [
            { id: 'role', label: '🪪 Role', color: 'white', at: [-3.2, 2.8], w: 3.8 },
            { id: 'goal', label: '🎯 Goal', color: 'white', at: [-3.2, 1.4], w: 3.8 },
            { id: 'rules', label: '🚧 Rules', color: 'white', at: [-3.2, 0], w: 3.8 },
            { id: 'tools', label: '🛠️ Tools', color: 'white', at: [-3.2, -1.4], w: 3.8 },
            { id: 'format', label: '📐 Format', color: 'white', at: [-3.2, -2.8], w: 3.8 },
            { id: 'agent', label: 'Agent', sub: 'waiting for a job', icon: '🤖', color: 'green', at: [2.2, 0] },
            { id: 'people', label: 'Patients', icon: '🙋', color: 'teal', at: [5.6, 0] },
          ],
          links: [
            { from: 'role', to: 'agent' },
            { from: 'goal', to: 'agent' },
            { from: 'rules', to: 'agent' },
            { from: 'tools', to: 'agent' },
            { from: 'format', to: 'agent' },
            { from: 'agent', to: 'people', two: true },
          ],
          flow: [
            { from: 'role', to: 'agent', token: '🪪', say: '<b>Role</b>: who the agent is, and for which business.' },
            { from: 'goal', to: 'agent', token: '🎯', say: '<b>Goal</b>: what “done” looks like, including when to hand over.' },
            { from: 'rules', to: 'agent', token: '🚧', say: '<b>Rules</b>: hard limits, clear enough to check in a log.' },
            { from: 'tools', to: 'agent', token: '🛠️', say: '<b>Tools</b>: which tool to use, and in which situation.' },
            { from: 'format', to: 'agent', token: '📐', say: '<b>Format</b>: the shape and length of each reply.' },
            { set: 'agent', sub: 'knows its job', say: 'Now the agent knows its job before anyone says hello.' },
            { from: 'agent', to: 'people', token: '💬', say: 'Every reply follows the same job description.' },
            { mark: 'agent', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: vague versus specific',
        text: `<p>Arun builds a booking agent for Sahyadri Clinic in Pune. His first system prompt is one line: <i>“You are a helpful assistant.”</i></p>
          <p>A patient mentions a bad cough, and the agent, trying to be “helpful”, suggests medicines. That isn’t its job, and it’s risky.</p>
          <p>His second version (below) fills in all five parts, and every line is specific. Same model, very different behaviour.</p>`,
        code: `You book appointments for Sahyadri Clinic, Pune.
Goal: every chat ends with a visit booked, moved or
  cancelled, or a short note for the front desk.
Rules: never give medical advice.
  Offer only times that get_slots returned.
Tools: call get_slots before offering any time.
Format: under 60 words, ending with the date and time.`,
        scene: {
          nodes: [
            { id: 'vague', label: '“Be helpful.”', sub: 'one vague line', icon: '🌫️', color: 'grey', at: [-5, 1.7] },
            { id: 'clear', label: 'Job description', sub: 'all five parts', icon: '📋', color: 'gold', at: [-5, -1.7], w: 2.8 },
            { id: 'agent', label: 'Clinic agent', icon: '🤖', color: 'green', at: [0, 0] },
            { id: 'bad', label: 'Suggests medicine', icon: '😬', color: 'red', at: [5, 1.7], w: 3 },
            { id: 'good', label: 'Books a visit', icon: '📅', color: 'teal', at: [5, -1.7], w: 3 },
          ],
          links: [
            { from: 'vague', to: 'agent' },
            { from: 'clear', to: 'agent' },
            { from: 'agent', to: 'bad' },
            { from: 'agent', to: 'good' },
          ],
          flow: [
            { from: 'vague', to: 'agent', token: '🌫️', say: 'Arun’s first prompt: “You are a helpful assistant.”' },
            { from: 'agent', to: 'bad', token: '💊', color: 'red', say: 'A patient mentions a cough. “Helpful” turns into medical advice.' },
            { mark: 'bad', ok: false },
            { from: 'clear', to: 'agent', token: '📋', say: 'Second try: role, goal, rules, tools and format, all specific.' },
            { from: 'agent', to: 'good', token: '📅', color: 'green', say: 'Now it checks free slots, books one and leaves medicine to the doctor.' },
            { mark: 'good', ok: true, say: 'Same model. Better job description, better behaviour.' },
          ],
        },
      },
      {
        title: 'How to judge each line',
        text: `<p>For every line, ask: <b>could I check this in a log?</b> If not, it’s a wish, not an instruction.</p>
          <ul>
            <li><b>Role</b>: name the business and the job. “You are an assistant” says nothing; “You are a genius!!!” is hype.</li>
            <li><b>Goal</b>: say what finished looks like. “Maximise time spent chatting” rewards the wrong thing.</li>
            <li><b>Rules</b>: “be careful” can’t be checked, and “always agree with the customer” is no limit at all. Use clear lines and numbers.</li>
            <li><b>Tools</b>: say when each tool fits. “Tools are available” or “run them all, every time” helps nobody.</li>
            <li><b>Format</b>: match the channel. A WhatsApp reply shouldn’t be a three-page essay.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'r1', label: '“Be careful.”', color: 'white', at: [-3.4, 2.1], w: 3.8 },
            { id: 'r2', label: '“Always agree.”', color: 'white', at: [-3.4, 0.7], w: 3.8 },
            { id: 'r3', label: 'No medical advice', color: 'white', at: [-3.4, -0.7], w: 3.8 },
            { id: 'r4', label: 'Max 2 bookings/day', color: 'white', at: [-3.4, -2.1], w: 3.8 },
            { id: 'log', label: 'Chat logs', sub: 'can you check it?', icon: '🔍', color: 'teal', shape: 'db', at: [3.2, 0] },
          ],
          flow: [
            { pulse: 'log', say: 'The test for every line: could you check it in a log?' },
            { from: 'r1', to: 'log', token: '❓' },
            { mark: 'r1', ok: false, say: '“Be careful.” Careful about what? There’s nothing to check.' },
            { from: 'r2', to: 'log', token: '❓' },
            { mark: 'r2', ok: false, say: '“Always agree” isn’t a limit. It removes every limit.' },
            { from: 'r3', to: 'log', token: '✅' },
            { mark: 'r3', ok: true, say: '“No medical advice”: easy to spot in a log.' },
            { from: 'r4', to: 'log', token: '✅' },
            { mark: 'r4', ok: true, say: 'A number is even easier to check.' },
          ],
        },
      },
    ],
    check: {
      q: 'A bus-ticket agent replies to travellers by SMS, where long messages get cut off. Which format line fits best?',
      options: [
        'Answer however you like.',
        'One short SMS: bus number, time and seat first, under 160 characters.',
        'Explain the whole route so travellers feel well informed.',
        'Be warm and friendly.',
      ],
      answer: 1,
      why: 'A format line should fit the channel and be checkable: short, key facts first, a clear limit. “Be friendly” is about tone, and it isn’t a format at all.',
    },
  },

  'reason-first': {
    steps: [
      {
        title: 'Think, then act',
        text: `<p>A good mechanic doesn’t grab a spanner the moment you arrive. First they note your complaint, what they already know about the car, and what they still need to find out. Then they run <i>one</i> test and read the result.</p>
          <p>Agents work better the same way. Before acting, they write a short <b>scratchpad</b>:</p>
          <ol>
            <li><b>Goal</b>: what “done” means, in one line.</li>
            <li><b>Known</b>: the facts already in hand.</li>
            <li><b>Missing</b>: the gap a tool could fill.</li>
            <li><b>Next action</b>: one tool call aimed at that gap.</li>
            <li><b>Check</b>: does the result move us towards the goal?</li>
          </ol>
          <p>Steps 4 and 5 repeat until a check shows the goal is met.</p>`,
        terms: [
          ['Scratchpad', 'Short notes the agent writes before acting: goal, known, missing, next step.'],
          ['Check', 'Reading a tool’s result against the goal before choosing what to do next.'],
        ],
        scene: {
          nodes: SCRATCHPAD,
          links: SCRATCHPAD_LINKS,
          flow: [
            { pulse: 'goal', say: '1. <b>Goal</b>: restate what “done” means, in one line.' },
            { from: 'goal', to: 'known', token: '📝', say: '2. <b>Known</b>: list the facts already in hand.' },
            { from: 'known', to: 'missing', token: '🕳️', say: '3. <b>Missing</b>: name the gap that a tool could fill.' },
            { from: 'missing', to: 'act', token: '🔧', say: '4. <b>Next action</b>: one tool call aimed at that gap.' },
            { from: 'act', to: 'check', token: '📬', say: '5. <b>Check</b>: read the result against the goal.' },
            { from: 'check', to: 'act', token: '🔁', say: 'Not done yet? Pick the next action, then check again.' },
            { from: 'act', to: 'check', token: '📬' },
            { set: 'check', sub: 'goal met!', say: 'When a check shows the goal is met, stop and report.' },
            { mark: 'check', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: a table for six',
        text: `<p>Priya asks: <i>“Book a table for six in Koregaon Park, Saturday at 8 pm. One of us is vegetarian.”</i></p>
          <p>Before touching a tool, the agent writes its scratchpad (below). Notice the rhythm: every action comes right after a <b>Missing</b> or a <b>Check</b> line, and every action is followed by its own <b>Check</b>.</p>
          <p>The second action only exists because the first check found something: just one of the free places suits a vegetarian.</p>`,
        code: `Goal: table for 6, Sat 8 pm, Koregaon Park
Known: 6 people, Saturday 20:00, 1 vegetarian
Missing: which places have a free table
Next action: search_tables(area="Koregaon Park", size=6)
Check: 2 free; only Green Leaf has good veg food
Next action: book_table(place="Green Leaf", time="Sat 20:00")
Check: booked, ref GL-7731; tell Priya`,
        scene: {
          nodes: [
            { id: 'priya', label: 'Priya', icon: '🙋', color: 'white', at: [-5.4, 0] },
            { id: 'agent', label: 'Agent', sub: 'goal: table for 6', icon: '🤖', color: 'green', at: [-1.4, 0] },
            { id: 'search', label: 'search_tables', icon: '🔎', color: 'teal', at: [3.4, 1.4] },
            { id: 'book', label: 'book_table', icon: '🍽️', color: 'gold', at: [3.4, -1.4] },
          ],
          links: [
            { from: 'priya', to: 'agent', two: true },
            { from: 'agent', to: 'search', two: true },
            { from: 'agent', to: 'book', two: true },
          ],
          flow: [
            { from: 'priya', to: 'agent', token: '🎯', say: 'Priya asks for a table for six, Saturday at 8 pm.' },
            { set: 'agent', sub: 'known: 6, Sat, 1 veg', say: 'Goal restated. Known: six people, Saturday, one vegetarian.' },
            { set: 'agent', sub: 'missing: free tables', say: 'Missing: which places have a free table. A tool can find out.' },
            { from: 'agent', to: 'search', token: '🔎', say: 'Next action: search for tables of six on Saturday.' },
            { from: 'search', to: 'agent', token: '📄', say: 'Check: two are free, but only Green Leaf suits a vegetarian.' },
            { from: 'agent', to: 'book', token: '🍽️', say: 'The next action comes from that check: book Green Leaf.' },
            { from: 'book', to: 'agent', token: '✅', color: 'green', say: 'Check: booked, reference GL-7731.' },
            { from: 'agent', to: 'priya', token: '💬', say: 'Goal met. It tells Priya the place, time and reference.' },
            { mark: 'agent', ok: true },
          ],
        },
      },
      {
        title: 'Putting the lines in order',
        text: `<p>Some lines only make sense after others. Use these rules:</p>
          <ul>
            <li>The <b>Goal</b> comes first. Everything else serves it.</li>
            <li><b>Known</b> comes before <b>Missing</b>: you can only spot a gap once you’ve listed what you have.</li>
            <li>A <b>Next action</b> comes right after a Missing line or a Check, never out of nowhere.</li>
            <li>Every action is followed by its own <b>Check</b>. Two actions in a row means acting on a guess.</li>
            <li>The last line is a Check that shows the goal is met.</li>
          </ul>
          <p>Today’s models also think internally, but asking for this structure makes plans easy to read and debug.</p>`,
        scene: {
          nodes: SCRATCHPAD,
          links: SCRATCHPAD_LINKS,
          flow: [
            { from: 'goal', to: 'act', token: '🎲', color: 'red', say: 'Mistake: jumping from the goal straight to a tool.' },
            { set: 'act', sub: 'a guess!', say: 'Without known and missing, the action is only a guess.' },
            { hide: 'check', say: 'Mistake: acting with no check after. Problems slip by unseen.' },
            { show: 'check' },
            { pulse: ['goal', 'known', 'missing'], say: 'Fix: goal, then known, then missing, before any tool.' },
            { from: 'missing', to: 'act', token: '🔧' },
            { set: 'act', sub: 'aimed at the gap', say: 'Now the action targets a real gap…' },
            { from: 'act', to: 'check', token: '📬', say: '…and its own check comes straight after.' },
            { mark: 'check', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'Meera’s agent has just written <code>Next action: get_bill(month="June")</code>. Which line should come straight after it?',
      options: [
        'Next action: send_reply(text="Your bill is high")',
        'Check: June bill is ₹2,340, double May’s, mostly air-conditioning',
        'Goal: explain why Meera’s June bill is so high',
      ],
      answer: 1,
      why: 'Every action is followed by a check that reads the result against the goal. Replying before checking would mean answering without knowing what the bill says.',
    },
  },

  'structured-output': {
    steps: [
      {
        title: 'Code can’t read “almost JSON”',
        text: `<p>When a person reads an agent’s reply, small changes don’t matter. When <b>code</b> reads it, they break everything. A stray “Sure! Here you go:” or a field called <code>Date</code> instead of <code>date</code>, and the program crashes.</p>
          <p>Think of a bank form: a box for the date, tick boxes for the account type, a star on every field you must fill. A <b>JSON schema</b> is that form, for the model.</p>
          <p>With <b>structured outputs</b>, the API makes the reply follow your schema’s shape (types, required fields, allowed values) instead of you hoping it will. Limits like <code>maxLength</code> are checked after the reply arrives, so your code still validates.</p>`,
        terms: [
          ['JSON', 'A plain-text format for data that code can read, like {"amount": 850}.'],
          ['JSON schema', 'Rules for the shape of that data: field names, types, allowed values, required fields.'],
          ['Structured outputs', 'An API feature that makes the model’s reply match your schema.'],
        ],
        scene: {
          nodes: [
            { id: 'model', label: 'Model', icon: '🧠', color: 'gold', at: [-5, 0] },
            { id: 'chatty', label: 'Free text', sub: '“Sure! Here it is…”', icon: '💬', color: 'red', at: [0, 1.7] },
            { id: 'json', label: 'Schema-shaped JSON', sub: 'fits the form', icon: '📦', color: 'green', at: [0, -1.7], w: 3.4 },
            { id: 'app', label: 'Your code', sub: 'reads exact fields', icon: '⚙️', color: 'teal', at: [5, 0] },
          ],
          links: [
            { from: 'model', to: 'chatty' },
            { from: 'chatty', to: 'app' },
            { from: 'model', to: 'json' },
            { from: 'json', to: 'app' },
          ],
          flow: [
            { from: 'model', to: 'chatty', token: '💬', say: 'Asked nicely for JSON, a model may still add chat or rename a field.' },
            { from: 'chatty', to: 'app', token: '📄', color: 'red', say: 'Your code expects exact fields, so it crashes.' },
            { mark: 'chatty', ok: false },
            { from: 'model', to: 'json', token: '📋', say: 'With a <b>schema</b>, the reply must fit the form you defined.' },
            { from: 'json', to: 'app', token: '📦', color: 'green', say: 'Every field is where your code expects it, every time.' },
            { mark: 'json', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: an expense claim',
        text: `<p>Arun photographs a taxi receipt from Pune airport. An agent turns it into an expense record for the finance system. Here is the schema it must fill (below):</p>
          <ul>
            <li><b>enum</b> lists the only allowed values. The finance code has a branch for travel, food and stay, and nothing else.</li>
            <li><b><code>"format": "date"</code></b> demands a real date like 2026-10-14, never “last Friday”.</li>
            <li><b>required</b> names the fields the code can’t work without.</li>
            <li><b>additionalProperties: false</b> forbids any field the schema doesn’t list.</li>
            <li><b>maxLength</b> keeps a free-text note short (checked when the reply is validated).</li>
          </ul>`,
        code: `{
  "type": "object",
  "properties": {
    "category": {"enum": ["travel", "food", "stay"]},
    "spent_on": {"type": "string", "format": "date"},
    "amount_inr": {"type": "number"},
    "employee_id": {"type": "string"},
    "note": {"type": "string", "maxLength": 100}
  },
  "required": ["category", "spent_on", "amount_inr", "employee_id"],
  "additionalProperties": false
}`,
        scene: {
          nodes: [
            { id: 'receipt', label: 'Taxi receipt', icon: '🧾', color: 'white', at: [-5.6, 0] },
            { id: 'model', label: 'Model', icon: '🧠', color: 'gold', at: [-2, 0] },
            { id: 'schema', label: 'Schema', sub: 'the form to fill', icon: '📐', color: 'purple', at: [1.6, 0] },
            { id: 'record', label: 'Expense record', sub: '{ }', icon: '🗂️', color: 'green', at: [5.2, 0] },
          ],
          links: [
            { from: 'receipt', to: 'model' },
            { from: 'model', to: 'schema' },
            { from: 'schema', to: 'record' },
          ],
          flow: [
            { from: 'receipt', to: 'model', token: '🧾', say: 'Arun uploads a taxi receipt: ₹850, Pune airport, 14 October.' },
            { from: 'model', to: 'schema', token: '📋', say: 'The model must fill the schema’s form, field by field.' },
            { set: 'schema', sub: 'category: 3 choices', say: '<b>enum</b>: category must be travel, food or stay. It picks travel.' },
            { set: 'schema', sub: 'date: 2026-10-14', say: '<b>format: date</b>: a real date, never “last Friday”.' },
            { set: 'schema', sub: 'employee_id: ✔', say: '<b>required</b>: no employee id, no record.' },
            { set: 'schema', sub: 'no extra fields', say: '<b>additionalProperties: false</b>: nothing your code doesn’t expect.' },
            { from: 'schema', to: 'record', token: '📦', color: 'green', say: 'Out comes a record the finance code can trust.' },
            { set: 'record', sub: 'travel · ₹850' },
            { mark: 'record', ok: true },
          ],
        },
      },
      {
        title: 'Spot the weak field',
        text: `<p>To judge a schema, ask of every field: <b>what could the model put here that would break my code?</b></p>
          <ul>
            <li>A plain <b>string</b> where only a few values make sense lets anything in. Use an <b>enum</b>.</li>
            <li>A plain string for a date allows “soon”. Add <code>"format": "date"</code>.</li>
            <li>The <b>wrong type</b> (a number for a name, an object for a date) makes every value wrong.</li>
            <li>An <b>optional</b> field your code always needs will one day be missing. Make it <b>required</b>.</li>
            <li><b>additionalProperties: true</b> invites surprise fields.</li>
            <li>A text field with no sensible length limit, or an absurd one, can bring back an essay.</li>
          </ul>`,
        example: '<p>A food app’s <code>spice_level</code> as <code>"type": "string"</code> lets the model write “medium-ish 🌶️”. As <code>"enum": ["mild", "medium", "hot"]</code>, it can’t.</p>',
        scene: {
          nodes: [
            { id: 'weak', label: 'type: string', sub: 'spice_level', color: 'grey', at: [-4.6, 1.7] },
            { id: 'strong', label: 'enum: 3 values', sub: 'mild · medium · hot', color: 'purple', at: [-4.6, -1.7] },
            { id: 'out1', label: '“medium-ish 🌶️”', color: 'white', at: [0.4, 1.7], w: 3 },
            { id: 'out2', label: '“medium”', color: 'white', at: [0.4, -1.7], w: 3 },
            { id: 'app', label: 'Kitchen code', sub: 'mild / medium / hot', icon: '🍳', color: 'teal', at: [5, 0] },
          ],
          links: [
            { from: 'weak', to: 'out1' },
            { from: 'strong', to: 'out2' },
            { from: 'out1', to: 'app' },
            { from: 'out2', to: 'app' },
          ],
          flow: [
            { from: 'weak', to: 'out1', token: '🎲', say: 'A plain string lets the model write anything, like “medium-ish”.' },
            { from: 'out1', to: 'app', token: '📄', color: 'red', say: 'The kitchen code has no branch for that.' },
            { mark: 'out1', ok: false },
            { from: 'strong', to: 'out2', token: '✅', say: 'An <b>enum</b> allows only the three values the code handles.' },
            { from: 'out2', to: 'app', token: '📄', color: 'green', say: 'Every order lands in a branch the code knows.' },
            { mark: 'out2', ok: true },
            { pulse: ['weak', 'strong'], say: 'Ask of every field: what could break my code here?' },
          ],
        },
      },
    ],
    check: {
      q: 'A flight-booking agent’s JSON sometimes includes an extra field, “seat_notes”, and the airline’s strict parser rejects it. Which schema change fixes this for good?',
      options: [
        'Add <code>"additionalProperties": false</code> to the schema',
        'Make every field optional',
        'Change every field’s type to string',
        'Add “please don’t add extra fields” to the prompt',
      ],
      answer: 0,
      why: 'additionalProperties: false forbids any field the schema doesn’t list, so the shape is exactly what the parser expects. A polite request in the prompt is a hope, not a guarantee.',
    },
  },

  'prompt-debug': {
    steps: [
      {
        title: 'Read the trace, not just the answer',
        text: `<p>When an agent gets something wrong, the final answer only shows the symptom. To find the cause, read its <b>trace</b>: the record of every step in one run, in order.</p>
          <p>Each row, called a <b>span</b>, is one step: the user’s message, a thought, a tool call with its arguments, the tool’s result, the final answer. Most traces also show how long each step took and how many tokens it used.</p>
          <p>It’s like ball-by-ball commentary in cricket. The final score says you lost; the commentary shows the over where it slipped away.</p>`,
        terms: [
          ['Trace', 'The full, ordered record of one agent run.'],
          ['Span', 'One row of a trace: a single step, with its time and tokens.'],
          ['Root cause', 'The first step that went wrong. Fix that, not the symptom.'],
        ],
        scene: {
          nodes: [
            { id: 'u', label: '🙋 user message', color: 'white', at: [-2.4, 2.8], w: 4.4 },
            { id: 'th', label: '💭 thought', color: 'white', at: [-2.4, 1.4], w: 4.4 },
            { id: 'call', label: '🔧 tool call', color: 'white', at: [-2.4, 0], w: 4.4 },
            { id: 'res', label: '📄 tool result', color: 'white', at: [-2.4, -1.4], w: 4.4 },
            { id: 'ans', label: '💬 final answer', color: 'white', at: [-2.4, -2.8], w: 4.4 },
            { id: 'agent', label: 'Agent run', icon: '🤖', color: 'green', at: [3.8, 1.2] },
            { id: 'you', label: 'You, debugging', icon: '🔍', color: 'gold', at: [3.8, -1.8], w: 2.9 },
          ],
          flow: [
            { from: 'agent', to: 'u', token: '📝', say: 'As the agent runs, every step is written down in order.' },
            { from: 'agent', to: 'th', token: '💭', say: 'What it thought…' },
            { from: 'agent', to: 'call', token: '🔧', say: '…which tool it called, with which arguments…' },
            { from: 'agent', to: 'res', token: '📄', say: '…what came back…' },
            { from: 'agent', to: 'ans', token: '💬', say: '…and what it finally told the user.' },
            { pulse: 'you', say: 'Later, you read it top to bottom, like ball-by-ball commentary.' },
            { pulse: ['u', 'th', 'call', 'res', 'ans'], say: 'Every row is a clue. The answer is only the last one.' },
          ],
        },
      },
      {
        title: 'The bug hides one step earlier',
        text: `<p>The place you <i>notice</i> a problem is rarely where it started. A wrong answer, an error or a crash usually shows up a step or two <b>after</b> the real mistake.</p>
          <p>So walk the trace from the top and compare every step with what the user actually asked. The <b>first step that disagrees</b> is your root cause.</p>
          <p>Meera asks for flights to Goa on 12 December and gets a list for 2 December. The answer is wrong, but it faithfully reports the result, and the result faithfully matches the call. The call is where “12” became “2”.</p>`,
        scene: {
          nodes: [
            { id: 'u', label: 'user: Goa, 12 Dec', color: 'white', at: [-1.6, 2.8], w: 4.4 },
            { id: 'th', label: 'think: search Goa', color: 'white', at: [-1.6, 1.4], w: 4.4 },
            { id: 'call', label: 'call: date="2 Dec"', color: 'white', at: [-1.6, 0], w: 4.4 },
            { id: 'res', label: 'result: 2 Dec list', color: 'white', at: [-1.6, -1.4], w: 4.4 },
            { id: 'ans', label: 'answer: 3 flights', color: 'white', at: [-1.6, -2.8], w: 4.4 },
            { id: 'meera', label: 'Meera', icon: '🙋', color: 'teal', at: [4.4, 0.2] },
          ],
          flow: [
            { from: 'meera', to: 'u', token: '📝', say: 'Meera asks for flights to Goa on <b>12</b> December.' },
            { from: 'ans', to: 'meera', token: '💬', say: 'She gets three flights… all on 2 December.' },
            { mark: 'ans', ok: false, say: 'That’s the symptom. Now walk the trace from the top.' },
            { pulse: 'th', say: 'The thought: “find flights to Goa”. That agrees with Meera.' },
            { pulse: 'call', say: 'The call: date="2 Dec". She said 12. First disagreement!' },
            { mark: 'call', ok: false, say: 'Root cause found. The result and answer just followed it.' },
          ],
        },
      },
      {
        title: 'Three bugs you will meet often',
        text: `<p>Most traces you debug will show one of these patterns:</p>
          <ul>
            <li><b>🎯 The call doesn’t match the request.</b> A name, date or number was changed or dropped on its way into the tool call. Fix: tell the agent to copy values exactly from the user’s words.</li>
            <li><b>🙋 A detail was missing, and the agent went ahead anyway.</b> It called the tool without it, or guessed. The errors that follow are only symptoms. Fix: “If a required detail is missing, ask the user first.”</li>
            <li><b>📦 The answer has the wrong shape.</b> Data wrapped in friendly chat makes the app’s parser fail. Fix: structured outputs, not a polite request.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 's1', label: 'Wrong answer', icon: '🎯', color: 'red', at: [-3.4, 2.3], w: 2.9 },
            { id: 's2', label: 'Errors pile up', icon: '🔁', color: 'red', at: [-3.4, 0], w: 2.9 },
            { id: 's3', label: 'App can’t parse', icon: '💥', color: 'red', at: [-3.4, -2.3], w: 2.9 },
            { id: 'c1', label: 'Call ≠ request', sub: 'look here', color: 'gold', at: [2.8, 2.3], w: 3.4 },
            { id: 'c2', label: 'Detail missing', sub: 'look here', color: 'gold', at: [2.8, 0], w: 3.4 },
            { id: 'c3', label: 'Chat around data', sub: 'look here', color: 'gold', at: [2.8, -2.3], w: 3.4 },
          ],
          links: [
            { from: 's1', to: 'c1' },
            { from: 's2', to: 'c2' },
            { from: 's3', to: 'c3' },
          ],
          flow: [
            { from: 's1', to: 'c1', token: '🔍', say: 'Wrong answer? Compare the call’s arguments with the user’s words.' },
            { set: 'c1', sub: 'copy values exactly', say: 'Fix: tell the agent to copy names, dates and numbers exactly.' },
            { from: 's2', to: 'c2', token: '🔍', say: 'Errors piling up? Find the first call made without a needed detail.' },
            { set: 'c2', sub: 'ask the user first', say: 'Fix: if a detail is missing, ask. Never guess, never call anyway.' },
            { from: 's3', to: 'c3', token: '🔍', say: 'App can’t parse the answer? Look at its shape.' },
            { set: 'c3', sub: 'structured outputs', say: 'Fix: structured outputs, not “please reply in JSON”.' },
          ],
        },
      },
      {
        title: 'Fix it where it broke',
        text: `<p>Arun types: <i>“Book me a cab to the airport.”</i> The trace shows a thought, then <code>book_cab(pickup="Pune station")</code>, then “driver on the way”, then a cheerful “Booked!”. But Arun is at home in Baner.</p>
          <p>The result and the answer are honest reports. The root cause is the call: the agent <b>invented</b> a pickup instead of asking.</p>
          <p>Fix it at that step, with a rule for that exact situation: “If the pickup is missing, ask for it.” A vague “be careful” won’t do. Then save the trace as an <b>eval case</b>, a test you re-run after every change, so the bug can’t sneak back.</p>`,
        scene: {
          nodes: [
            { id: 'u', label: 'user: cab, airport', color: 'white', at: [-3, 2.1], w: 4 },
            { id: 'call', label: 'pickup="station"', color: 'white', at: [-3, 0.7], w: 4 },
            { id: 'res', label: 'driver → station', color: 'white', at: [-3, -0.7], w: 4 },
            { id: 'ans', label: 'answer: “Booked!”', color: 'white', at: [-3, -2.1], w: 4 },
            { id: 'fix', label: 'Prompt rule', sub: 'ask for pickup', icon: '📜', color: 'gold', at: [3.4, 1.2] },
            { id: 'eval', label: '🧪 Eval case', sub: 'this exact trace', color: 'green', at: [3.4, -1.8] },
          ],
          links: [
            { from: 'call', to: 'fix' },
            { from: 'fix', to: 'eval' },
          ],
          flow: [
            { pulse: 'u', say: 'Arun asks for a cab to the airport, with no pickup.' },
            { pulse: 'call', say: 'The agent calls book_cab with pickup “Pune station”: a guess.' },
            { pulse: ['res', 'ans'], say: 'The result and answer look fine. Arun is at home in Baner.' },
            { mark: 'call', ok: false, say: 'Root cause: the call with an invented pickup.' },
            { from: 'call', to: 'fix', token: '🛠️', say: 'Fix that step: “If the pickup is missing, ask for it.”' },
            { from: 'fix', to: 'eval', token: '🧪', say: 'Save the trace as an eval case, so the bug can’t return.' },
            { mark: 'eval', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'User: “Cancel my 3 pm meeting, but keep the 5 pm one.” Trace: (1) thought: user wants today’s meetings cancelled → (2) call <code>cancel_meetings(day="today")</code> → (3) result: 2 meetings cancelled → (4) answer: “Done!” Which step went wrong first?',
      options: [
        '(1) The thought: it misread the request',
        '(2) The tool call',
        '(3) The tool result',
        '(4) The final answer',
      ],
      answer: 0,
      why: 'The call faithfully followed the thought, and the result followed the call. The first step that disagrees with the user is the thought, so that’s where to fix the prompt.',
    },
  },
};
