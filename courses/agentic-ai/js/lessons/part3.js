// Lessons for 🧰 Part 3 · Tool Forge. Each chapter's lesson is read before its challenge:
// steps of explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'function-calling': {
    steps: [
      {
        title: 'The model asks; your code does',
        text: `<p>A model can’t run code or touch the outside world. With <b>function calling</b> (also called tool use) it can <b>ask</b> for a tool to be run.</p>
          <p>Picture a restaurant. You can’t walk into the kitchen. You choose from the <b>menu</b> (the tools your app describes), the waiter (your code) takes the order to the kitchen (your function), and brings the dish back (the <b>result</b>).</p>
          <p>The model writes its order as a <b>tool_use</b> request: a tool name plus JSON arguments. Your code runs the function and replies with a <b>tool_result</b>.</p>`,
        terms: [
          ['Tool definition', 'A name, a description and an input_schema (JSON Schema) describing the arguments.'],
          ['tool_use', 'The model’s request: which tool, with which arguments, plus an id.'],
          ['tool_result', 'Your reply with the tool’s output, carrying the same id.'],
        ],
        scene: {
          nodes: [
            { id: 'user', label: 'User', icon: '🙋', color: 'white', at: [-5.6, 0] },
            { id: 'code', label: 'Your code', sub: 'runs the loop', icon: '💻', color: 'teal', at: [-1.6, 0] },
            { id: 'model', label: 'Model', sub: 'asks, never runs', icon: '🧠', color: 'gold', at: [3.6, 1.8] },
            { id: 'tool', label: 'get_fx_rate', sub: 'your function', icon: '⚙️', color: 'green', at: [3.6, -1.8] },
          ],
          links: [
            { from: 'user', to: 'code', two: true },
            { from: 'code', to: 'model', two: true },
            { from: 'code', to: 'tool', two: true },
          ],
          flow: [
            { from: 'user', to: 'code', token: '❓', say: 'A user asks: “What is $20 in rupees?”' },
            { from: 'code', to: 'model', token: '📋', say: 'Your code sends the question plus the <b>tools</b>: names, descriptions, schemas.' },
            { from: 'model', to: 'code', token: '🧾', say: 'The model replies with a <b>tool_use</b>: get_fx_rate, from USD to INR.' },
            { from: 'code', to: 'tool', token: '⚙️', say: 'Your code, not the model, runs the function.' },
            { from: 'tool', to: 'code', token: '📄', say: 'It returns today’s rate.' },
            { from: 'code', to: 'model', token: '📬', say: 'Your code sends that back as a <b>tool_result</b>.' },
            { from: 'model', to: 'code', token: '💬', say: 'Now the model has what it needs, and writes the answer.' },
            { from: 'code', to: 'user', token: '💬', say: 'When it answers instead of asking, the loop ends.' },
          ],
        },
      },
      {
        title: 'What travels back and forth',
        text: `<p>Your code keeps a list called <code>messages</code> and sends the <b>whole list</b> on every call. The model has no memory between calls: the list is its memory.</p>
          <ol>
            <li>The list starts with the user’s question.</li>
            <li>If the reply’s <code>stop_reason</code> is <b>“tool_use”</b>, it wants a tool. Append that assistant message, whole.</li>
            <li>Run the tool, then append a <b>user</b> message holding a <code>tool_result</code> whose <code>tool_use_id</code> matches the request’s <code>id</code>.</li>
            <li>Call again. When <code>stop_reason</code> is <b>“end_turn”</b>, the model has finished: that’s the answer.</li>
          </ol>`,
        code: `# a block in the model's reply (stop_reason "tool_use")
{"type": "tool_use", "id": "toolu_01A", "name": "get_fx_rate",
 "input": {"from": "USD", "to": "INR"}}

# a block in your next user message
{"type": "tool_result", "tool_use_id": "toolu_01A", "content": "84.1"}`,
        scene: {
          zones: [{ label: 'messages', at: [-2.4, 0.3], w: 5.4, h: 7.6, color: 'teal' }],
          nodes: [
            { id: 'm1', label: 'user', sub: 'the question', color: 'white', at: [-2.4, 2.4], w: 4.4 },
            { id: 'm2', label: 'assistant', sub: 'tool_use · id A', color: 'gold', at: [-2.4, 0.8], w: 4.4, hidden: true },
            { id: 'm3', label: 'user', sub: 'tool_result · id A', color: 'white', at: [-2.4, -0.8], w: 4.4, hidden: true },
            { id: 'm4', label: 'assistant', sub: 'final answer', color: 'gold', at: [-2.4, -2.4], w: 4.4, hidden: true },
            { id: 'model', label: 'Model', sub: 'no memory', icon: '🧠', color: 'gold', at: [4, 0] },
          ],
          flow: [
            { pulse: 'm1', say: 'The list starts with the user’s question.' },
            { from: 'm1', to: 'model', token: '📨', say: 'Your code sends the whole list. The list is the model’s memory.' },
            { show: 'm2', say: 'Reply: stop_reason “tool_use”. Append the assistant message, whole.' },
            { show: 'm3', say: 'Run the tool. Add a user message with the tool_result, same id.' },
            { from: 'm3', to: 'model', token: '📨', say: 'Send the longer list. The model sees its request and the result.' },
            { show: 'm4', say: 'This time stop_reason is “end_turn”: the final answer. Stop.' },
            { mark: 'm4', ok: true },
          ],
        },
      },
      {
        title: 'Getting the loop in order',
        text: `<p>When you write the loop yourself, a few rules decide the order of the lines:</p>
          <ul>
            <li><b>Set up before you loop.</b> The user’s message goes into the list once, before the loop starts.</li>
            <li><b>Check for the end first.</b> Right after each call, if the model has finished, stop. Only otherwise go on to tools.</li>
            <li><b>Request before result.</b> Append the assistant turn holding the tool_use blocks, then the results. The API rejects a result with no request before it.</li>
            <li><b>One message for all results.</b> If the model asked for several tools at once, send every tool_result together in one user message.</li>
          </ul>`,
        scene: {
          zones: [
            { label: '✘ wrong order', at: [-2.6, 1.7], w: 7.8, h: 2.4, color: 'red' },
            { label: '✔ right order', at: [-2.6, -1.7], w: 7.8, h: 2.4, color: 'green' },
          ],
          nodes: [
            { id: 'w1', label: '🙋 tool_result', color: 'white', at: [-4.4, 1.6], w: 3 },
            { id: 'w2', label: '🤖 tool_use', color: 'white', at: [-0.8, 1.6], w: 3 },
            { id: 'r1', label: '🤖 tool_use', color: 'white', at: [-4.4, -1.8], w: 3 },
            { id: 'r2', label: '🙋 tool_result', color: 'white', at: [-0.8, -1.8], w: 3 },
            { id: 'api', label: 'Model API', icon: '🧠', color: 'gold', at: [4.4, 0] },
          ],
          links: [
            { from: 'w1', to: 'w2' },
            { from: 'r1', to: 'r2' },
          ],
          flow: [
            { pulse: ['w1', 'w2'], say: 'Wrong: the result is appended before the request it answers.' },
            { from: 'w2', to: 'api', token: '📨', color: 'red', say: 'The API rejects it: a tool_result needs its tool_use first.' },
            { mark: 'w1', ok: false },
            { pulse: ['r1', 'r2'], say: 'Right: the assistant’s tool_use, then the matching tool_result.' },
            { from: 'r2', to: 'api', token: '📨', color: 'green', say: 'Request and result line up by id. The model carries on.' },
            { mark: 'r2', ok: true },
            { pulse: 'api', say: 'And after every call, check for “end_turn” before running tools.' },
          ],
        },
      },
    ],
    check: {
      q: 'Priya’s app gives the model a send_sms tool. The model replies with a tool_use block asking for send_sms. Has the SMS been sent?',
      options: [
        'Yes: writing the tool_use block sends it',
        'No: nothing is sent until Priya’s code runs send_sms',
        'Yes: the API runs every tool automatically',
      ],
      answer: 1,
      why: 'A tool_use block is only a request. Nothing happens in the world until your code runs the function; then you send the outcome back as a tool_result.',
    },
  },

  'good-tools': {
    steps: [
      {
        title: 'The model only sees the label',
        text: `<p>Imagine a cupboard of identical grey boxes. You can’t see inside, so you choose by the <b>label</b>. A box marked “stuff” is a guess. One marked “AA batteries, pack of 4” is easy.</p>
          <p>That’s how a model picks tools. It never sees your code. It only sees each tool’s <b>name</b>, <b>description</b> and <b>input schema</b>, so those must say exactly what the tool does, when to use it, and what it needs.</p>
          <p>And because a confused or tricked agent can misuse any tool, give each one only the power its job needs.</p>`,
        terms: [
          ['Tool description', 'A mini prompt: what the tool does, when to use it, what it returns.'],
          ['Input schema', 'JSON Schema for the arguments: types, formats, required fields.'],
          ['Least privilege', 'Give a tool only the access its job needs, and nothing more.'],
        ],
        scene: {
          nodes: [
            { id: 'user', label: 'Patient', icon: '🙋', color: 'white', at: [-5.8, 0] },
            { id: 'model', label: 'Model', sub: 'reads labels only', icon: '🧠', color: 'gold', at: [-2, 0] },
            { id: 't1', label: 'do_things', sub: '“Helps with stuff.”', icon: '❔', color: 'grey', at: [3.4, 2.4], w: 3.2 },
            { id: 't2', label: 'find_free_slots', sub: 'clear description', icon: '📅', color: 'green', at: [3.4, 0], w: 3.2 },
            { id: 't3', label: 'clinic_db', sub: '“Database access.”', icon: '🗄️', color: 'red', at: [3.4, -2.4], w: 3.2 },
          ],
          links: [
            { from: 'user', to: 'model' },
            { from: 'model', to: 't1' },
            { from: 'model', to: 't2', two: true },
            { from: 'model', to: 't3' },
          ],
          flow: [
            { from: 'user', to: 'model', token: '❓', say: 'A patient asks: “Any slot with Dr Rao on Friday?”' },
            { pulse: ['t1', 't2', 't3'], say: 'The model never sees your code: only names, descriptions and schemas.' },
            { pulse: 't1', say: '“do_things… helps with stuff.” Helps how? It can only guess.' },
            { pulse: 't3', say: '“clinic_db” could read, change or delete anything. Risky.' },
            { from: 'model', to: 't2', token: '📅', say: '“find_free_slots” says what, when, and what comes back. Easy pick.' },
            { from: 't2', to: 'model', token: '🕒', color: 'green', say: 'Back come Friday’s free times: 10:30 and 15:00.' },
            { mark: 't2', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: from vague to clear',
        text: `<p>Arun’s clinic agent had one tool: <code>clinic_db</code>, described as “Accesses the database.” It could read or delete any table. The agent used it for everything, and once wiped a booking it only meant to look up.</p>
          <p>He replaced it with narrow tools. The one below only <b>looks up</b> free slots; booking is a separate tool that changes one appointment at a time.</p>
          <p>Look at each part: a verb-and-noun <b>name</b>, a <b>description</b> saying what, when and what comes back, <b>typed inputs</b> with a real date format, and <code>strict: true</code>, so every call’s inputs match the schema exactly.</p>`,
        code: `{
  "name": "find_free_slots",
  "description": "Free slots for one doctor on one date. Use before
     offering a patient a time. Returns up to 8 times, like 10:30.",
  "strict": true,
  "input_schema": {
    "type": "object",
    "properties": {
      "doctor_id": {"type": "string"},
      "date": {"type": "string", "format": "date"}
    },
    "required": ["doctor_id", "date"],
    "additionalProperties": false
  }
}`,
        scene: {
          nodes: [
            { id: 'db', label: 'clinic_db', sub: 'read + delete all', icon: '🗄️', color: 'red', at: [-4.2, 0] },
            { id: 'find', label: 'find_free_slots', sub: 'read-only', icon: '📅', color: 'green', at: [2.8, 1.6], w: 3.2, hidden: true },
            { id: 'book', label: 'book_slot', sub: 'one booking', icon: '✍️', color: 'gold', at: [2.8, -1.7], w: 3.2, hidden: true },
          ],
          links: [
            { from: 'db', to: 'find' },
            { from: 'db', to: 'book' },
          ],
          flow: [
            { pulse: 'db', say: 'Before: one tool, clinic_db, “Accesses the database.”' },
            { mark: 'db', ok: false, say: 'Vague, and it can read or delete any table. Far too much power.' },
            { show: 'find', say: 'After: find_free_slots. A verb and a noun, one job, read-only.' },
            { show: 'book', say: 'Booking is a separate tool that changes one appointment only.' },
            { set: 'find', sub: 'doctor_id + date', say: 'Typed inputs: a doctor id and a real date, both required.' },
            { mark: 'find', ok: true, say: 'Clear name, clear description, typed inputs, least privilege.' },
          ],
        },
      },
      {
        title: 'A checklist for every tool',
        text: `<p>Before you give an agent a tool, run down this list:</p>
          <ul>
            <li><b>Name</b>: a verb and a noun, like <code>search_books</code> or <code>create_event</code>. Not a bare noun like “files”, not “helper”.</li>
            <li><b>Description</b>: what it does, when to use it, what it returns. “Handles records.” says none of that, and “The ultimate tool!” is noise.</li>
            <li><b>Inputs</b>: a real type for each, a format where one fits (date, email), and the required fields listed. No type means anything goes.</li>
            <li><b>Scope</b>: only the power the job needs. Read-only if it only reads; one record, not the whole table.</li>
            <li><b>strict: true</b>: the API then guarantees the inputs match your schema.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'n1', label: 'Name: verb + noun', color: 'white', at: [-2.6, 2.8], w: 4.4 },
            { id: 'n2', label: 'Clear description', color: 'white', at: [-2.6, 1.4], w: 4.4 },
            { id: 'n3', label: 'Typed inputs', color: 'white', at: [-2.6, 0], w: 4.4 },
            { id: 'n4', label: 'Least privilege', color: 'white', at: [-2.6, -1.4], w: 4.4 },
            { id: 'n5', label: 'strict: true', color: 'white', at: [-2.6, -2.8], w: 4.4 },
            { id: 'tool', label: 'A tool the model\ncan trust', h: 1.5, icon: '🧰', color: 'green', at: [3.8, 0], w: 3 },
          ],
          flow: [
            { from: 'n1', to: 'tool', token: '🏷️', say: 'Name: a verb and a noun, like search_books or create_event.' },
            { from: 'n2', to: 'tool', token: '📝', say: 'Description: what it does, when to use it, what it returns.' },
            { from: 'n3', to: 'tool', token: '🔢', say: 'Inputs: real types and formats, with required fields listed.' },
            { from: 'n4', to: 'tool', token: '🔒', say: 'Scope: only the power the job needs. Read-only if it only reads.' },
            { from: 'n5', to: 'tool', token: '✅', say: '<b>strict: true</b>: every call’s inputs match the schema exactly.' },
            { mark: 'tool', ok: true, say: 'Most “wrong tool” bugs are fixed by a better name or description.' },
          ],
        },
      },
    ],
    check: {
      q: 'A help-desk agent has two tools, search_docs and search_tickets. For policy questions it keeps searching old tickets instead of the docs. What is the best first fix?',
      options: [
        'Rewrite the description of search_docs: “Find official policy and how-to articles. Use for any policy question. Returns titles and links.”',
        'Switch to a bigger model',
        'Merge both into one tool called search',
        'Ask users to phrase their questions differently',
      ],
      answer: 0,
      why: 'The model picks tools from their names and descriptions. Saying what each tool is for, when to use it and what it returns fixes most wrong-tool picks.',
    },
  },

  'tool-errors': {
    steps: [
      {
        title: 'Read the error, then choose',
        text: `<p>Tools fail all the time: servers get busy, inputs are wrong, details are missing. A good agent doesn’t panic or give up. It <b>reads the error</b> and picks one of four moves.</p>
          <p>Think of phoning a friend. Line busy? Wait and call back. Misdialled? Check the number and redial. Don’t know their new number? Ask someone who does. Still no answer after several tries? Stop, and tell whoever asked you to call.</p>
          <p>For this to work, your code must send each failure back to the model as a <code>tool_result</code> marked <code>is_error: true</code>, with a message that says what went wrong.</p>`,
        terms: [
          ['Transient error', 'A temporary failure (busy, rate-limited, timed out) that may work if you try again later.'],
          ['Backoff', 'Waiting longer before each retry: 1 s, then 2 s, then 4 s.'],
          ['is_error', 'A flag on a tool_result that tells the model the call failed.'],
        ],
        scene: {
          nodes: [
            { id: 'err', label: 'Tool error', sub: 'read it first', icon: '⚠️', color: 'white', at: [0, 0], w: 2.8 },
            { id: 'retry', label: 'Retry', sub: 'it’s temporary', icon: '⏳', color: 'blue', at: [-5, 2] },
            { id: 'fix', label: 'Fix arguments', sub: 'agent’s mistake', icon: '🔧', color: 'gold', at: [5, 2] },
            { id: 'ask', label: 'Ask the user', sub: 'detail missing', icon: '🙋', color: 'teal', at: [-5, -2] },
            { id: 'stop', label: 'Stop & report', sub: 'won’t get better', icon: '🛑', color: 'red', at: [5, -2] },
          ],
          links: [
            { from: 'err', to: 'retry' },
            { from: 'err', to: 'fix' },
            { from: 'err', to: 'ask' },
            { from: 'err', to: 'stop' },
          ],
          flow: [
            { pulse: 'err', say: 'A tool call failed. Before doing anything, read what the error says.' },
            { from: 'err', to: 'retry', token: '⏳', say: 'Temporary, like busy or rate-limited? Wait, then <b>retry</b>, waiting longer each time.' },
            { from: 'err', to: 'fix', token: '🔧', say: 'The agent’s own mistake, like a bad format? <b>Fix the arguments</b>.' },
            { from: 'err', to: 'ask', token: '🙋', say: 'Needs a detail only the user knows? <b>Ask the user</b>. Never guess.' },
            { from: 'err', to: 'stop', token: '🛑', say: 'Keeps failing, or can’t be fixed? <b>Stop and report</b> honestly.' },
          ],
        },
      },
      {
        title: 'Watch one: booking a bus',
        text: `<p>Meera asks: <i>“Book me a seat on a bus from Pune to Nashik on Friday.”</i> Watch the agent handle three different failures in one run:</p>
          <ol>
            <li><code>search_buses(from="Pnue")</code> → “City not found: Pnue”. Meera wrote <i>Pune</i>, so the typo is the agent’s own. It fixes the argument.</li>
            <li>Next: “Request timed out”. That’s temporary, so it waits a moment and retries. Three buses come back.</li>
            <li><code>book_seat</code> → “Missing required field: passenger_age”. Meera never said, so it <b>asks her</b> rather than guessing.</li>
          </ol>`,
        scene: {
          nodes: [
            { id: 'meera', label: 'Meera', icon: '🙋', color: 'white', at: [-5.6, 0] },
            { id: 'agent', label: 'Agent', sub: 'booking a bus', icon: '🤖', color: 'green', at: [-1.6, 0] },
            { id: 'search', label: 'search_buses', icon: '🚌', color: 'teal', at: [3.6, 1.5] },
            { id: 'book', label: 'book_seat', icon: '🎫', color: 'gold', at: [3.6, -1.5] },
          ],
          links: [
            { from: 'meera', to: 'agent', two: true },
            { from: 'agent', to: 'search', two: true },
            { from: 'agent', to: 'book', two: true },
          ],
          flow: [
            { from: 'agent', to: 'search', token: '🔎', say: 'The agent calls search_buses with from="Pnue". Oops.' },
            { from: 'search', to: 'agent', token: '⚠️', color: 'red', say: '“City not found: Pnue.” Meera wrote Pune: the typo is the agent’s.' },
            { from: 'agent', to: 'search', token: '🔧', say: 'It fixes the argument and calls again with “Pune”.' },
            { from: 'search', to: 'agent', token: '⏳', color: 'orange', say: '“Request timed out.” Temporary, so it waits a moment and retries.' },
            { from: 'agent', to: 'search', token: '🔁' },
            { from: 'search', to: 'agent', token: '🚌', color: 'green', say: 'The retry works: three buses on Friday.' },
            { from: 'agent', to: 'book', token: '🎫', say: 'It tries to book a seat on the 9 am bus…' },
            { from: 'book', to: 'agent', token: '⚠️', color: 'red', say: '“Missing: passenger_age.” Only Meera knows that.' },
            { from: 'agent', to: 'meera', token: '🙋', say: 'So it asks her, instead of inventing an age.' },
            { mark: 'agent', ok: true },
          ],
        },
      },
      {
        title: 'Telling them apart',
        text: `<p>Read the code and the message, then ask: <b>will trying again change anything?</b></p>
          <ul>
            <li><b>Busy, rate-limited (429), timed out, temporarily down (503)</b>: yes, later. Wait and retry, longer each time, and respect any “retry after” time.</li>
            <li><b>“Invalid …” or “not found”</b>: not by itself. First compare your arguments with the user’s words. If the mistake is yours, fix it.</li>
            <li><b>A required detail the user never gave</b>: ask them. Never invent it.</li>
            <li><b>The same failure again and again</b>: stop. Tell the user what failed and what you tried.</li>
          </ul>
          <p>Never pretend it worked, and never fire off fast retries of the same bad call.</p>`,
        scene: {
          nodes: [
            { id: 'a1', label: 'Try 1', sub: 'timed out', icon: '📡', color: 'white', at: [-4.8, 0] },
            { id: 'a2', label: 'Try 2', sub: 'after 1 s', icon: '⏳', color: 'white', at: [-1.6, 0] },
            { id: 'a3', label: 'Try 3', sub: 'after 2 s', icon: '⏳', color: 'white', at: [1.6, 0] },
            { id: 'stop', label: 'Stop & report', sub: 'say what you tried', icon: '🛑', color: 'red', at: [4.8, 0] },
          ],
          links: [
            { from: 'a1', to: 'a2' },
            { from: 'a2', to: 'a3' },
            { from: 'a3', to: 'stop' },
          ],
          flow: [
            { pulse: 'a1', say: 'The service timed out. Temporary, so a retry is worth it.' },
            { mark: 'a1', ok: false },
            { from: 'a1', to: 'a2', token: '⏳', say: 'Wait 1 second, try again. Timed out again.' },
            { mark: 'a2', ok: false },
            { from: 'a2', to: 'a3', token: '⏳', say: 'Wait twice as long, try again. Still timing out.' },
            { mark: 'a3', ok: false },
            { from: 'a3', to: 'stop', token: '🛑', say: 'Three failures: stop. Tell the user it’s down and what you tried.' },
            { mark: 'stop', ok: true, say: 'Honest and useful. Never pretend it worked.' },
          ],
        },
      },
    ],
    check: {
      q: 'A currency tool replies: Error: unknown currency “RUPEES”, use a 3-letter code like “INR”. What should the agent do?',
      options: [
        'Wait a few seconds and retry the same call',
        'Call again with “INR”',
        'Tell the user the currency service is down',
        'Guess the exchange rate',
      ],
      answer: 1,
      why: 'The error says exactly what was wrong with the agent’s own input. Waiting won’t fix a bad argument; correcting it will.',
    },
  },

  'tool-loop': {
    steps: [
      {
        title: 'Plan the loop like an errand run',
        text: `<p>You now know every piece: tools, the loop, errors. The last skill is <b>planning</b>: which tools to call, in what order, at what cost.</p>
          <p>Every lap of the loop costs tokens and time: another model call, plus a tool result the model must read. So plan like an errand run on limited petrol: visit only the shops you need, in a sensible order, and go home when you’re done.</p>
          <p>A good plan uses <b>only the tools the request needs</b>, puts <b>data before the steps that use it</b>, picks <b>cheap, specific</b> tools, and ends with the <b>answer</b>.</p>`,
        terms: [
          ['Token budget', 'The most tokens you allow one run to spend.'],
          ['Dependency', 'A step that needs another step’s result first.'],
          ['Final answer', 'The step that replies to the user. Until then, the task isn’t done.'],
        ],
        scene: {
          nodes: [
            { id: 'req', label: 'Request', sub: '₹2,000 of petrol?', icon: '🙋', color: 'white', at: [-4.8, 0.8] },
            { id: 'fuel', label: 'get_fuel_price', sub: '30 tokens', icon: '⛽', color: 'teal', at: [-1.6, 0.8] },
            { id: 'calc', label: 'calculator', sub: '20 tokens', icon: '🧮', color: 'green', at: [1.6, 0.8] },
            { id: 'ans', label: 'final_answer', sub: '15 tokens', icon: '💬', color: 'gold', at: [4.8, 0.8] },
            { id: 'budget', label: 'Token budget', sub: '0 / 200 used', icon: '🪙', color: 'white', at: [0, -2.2], w: 3 },
          ],
          links: [
            { from: 'req', to: 'fuel' },
            { from: 'fuel', to: 'calc' },
            { from: 'calc', to: 'ans' },
          ],
          flow: [
            { pulse: 'req', say: 'Request: “How many litres of petrol will ₹2,000 buy in Pune?”' },
            { from: 'req', to: 'fuel', token: '⛽', say: 'First, get the data: today’s petrol price in Pune.' },
            { set: 'budget', sub: '30 / 200 used', say: 'Each call spends tokens: 30 so far.' },
            { from: 'fuel', to: 'calc', token: '🧮', say: 'Then use it: ₹2,000 ÷ ₹105 a litre ≈ 19 litres.' },
            { set: 'budget', sub: '50 / 200 used' },
            { from: 'calc', to: 'ans', token: '💬', say: 'Then answer. The task isn’t done until the user hears back.' },
            { set: 'budget', sub: '65 / 200 used', say: 'Three steps, 65 tokens: needed, in order, cheap.' },
            { mark: 'ans', ok: true },
          ],
        },
      },
      {
        title: 'Needs before uses',
        text: `<p>Some steps <b>depend</b> on others. A calculator can’t convert a price it hasn’t been given. An answer can’t report a number nobody has found yet.</p>
          <p>So for each step, ask: <b>what does it need, and which earlier step provides it?</b> Draw those arrows and the order falls out: get, then compute, then answer.</p>
          <p>A step placed too early fails, and the whole run is wasted, tokens and all. And not every request needs every kind of step: if the user already gave the number, skip the data step.</p>`,
        scene: {
          zones: [
            { label: 'Plan A', at: [0, 1.7], w: 11.6, h: 2.4, color: 'red' },
            { label: 'Plan B', at: [0, -1.7], w: 11.6, h: 2.4, color: 'green' },
          ],
          nodes: [
            { id: 'w1', label: 'calculator', color: 'green', at: [-3.6, 1.6] },
            { id: 'w2', label: 'get_fuel_price', color: 'teal', at: [0, 1.6] },
            { id: 'w3', label: 'final_answer', color: 'gold', at: [3.6, 1.6] },
            { id: 'r1', label: 'get_fuel_price', color: 'teal', at: [-3.6, -1.8] },
            { id: 'r2', label: 'calculator', color: 'green', at: [0, -1.8] },
            { id: 'r3', label: 'final_answer', color: 'gold', at: [3.6, -1.8] },
          ],
          links: [
            { from: 'w1', to: 'w2' },
            { from: 'w2', to: 'w3' },
            { from: 'r1', to: 'r2' },
            { from: 'r2', to: 'r3' },
          ],
          flow: [
            { pulse: ['w1', 'w2', 'w3'], say: 'Plan A: calculator first, then the price, then the answer.' },
            { mark: 'w1', ok: false, say: 'The calculator has nothing to work on yet. The run fails at step 1.' },
            { pulse: ['r1', 'r2', 'r3'], say: 'Plan B: get the price, then calculate, then answer.' },
            { from: 'r1', to: 'r2', token: '📄', say: 'The price flows into the calculator…' },
            { from: 'r2', to: 'r3', token: '🧮', say: '…and the result flows into the answer.' },
            { mark: 'r3', ok: true, say: 'A step that <b>uses</b> a value comes after the step that <b>gets</b> it.' },
          ],
        },
      },
      {
        title: 'Cheap and specific beats big and general',
        text: `<p>Often two tools could do a job. A general <b>web search</b> might find the petrol price, but it returns pages of text that are expensive to read and easy to misread, and it can cost more than your whole budget. A specific <b>get_fuel_price</b> returns one exact number for a fraction of the cost.</p>
          <p>Also leave out tools <b>nobody asked for</b>. Sending an SMS, booking or refunding when the user only asked a question wastes tokens and can do real harm.</p>
          <p>The best plan is the <b>shortest one that fully does the job</b>.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'budget: 200', icon: '🤖', color: 'green', at: [-4.8, 0] },
            { id: 'search', label: 'web_search', sub: '250 tokens', icon: '🔎', color: 'purple', at: [0.8, 1.7] },
            { id: 'specific', label: 'get_fuel_price', sub: '30 tokens', icon: '⛽', color: 'teal', at: [0.8, -1.7] },
            { id: 'extra', label: 'send_sms', sub: 'nobody asked', icon: '📱', color: 'grey', at: [5.2, 0] },
          ],
          links: [
            { from: 'agent', to: 'search', two: true },
            { from: 'agent', to: 'specific', two: true },
          ],
          flow: [
            { from: 'agent', to: 'search', token: '🔎', say: 'web_search could find the petrol price…' },
            { from: 'search', to: 'agent', token: '📚', color: 'red', say: '…but returns pages of text: 250 tokens, over the whole budget.' },
            { mark: 'search', ok: false },
            { from: 'agent', to: 'specific', token: '⛽', say: 'A specific tool returns one exact number for 30 tokens.' },
            { from: 'specific', to: 'agent', token: '📄', color: 'green' },
            { mark: 'specific', ok: true, say: 'Pick the narrowest tool that answers the question.' },
            { pulse: 'extra', say: 'And skip tools nobody asked for, like an unrequested SMS.' },
            { mark: 'extra', ok: false },
          ],
        },
      },
      {
        title: 'A recipe for any request',
        text: `<p>Plan any request with four questions:</p>
          <ol>
            <li><b>What does the user want back?</b> A number, a status, a booking?</li>
            <li><b>What data is missing?</b> Pick the most direct, cheapest tool that gets it. If the user already gave it, skip this step.</li>
            <li><b>Does it need converting or calculating?</b> Only then add a calculator or similar.</li>
            <li><b>Answer</b>, from what the tools returned.</li>
          </ol>
          <p>Then check the plan: every step needed, nothing nobody asked for, each step after what it needs, and the total under budget.</p>`,
        example: '<p>“Is train 12127 running late?” One lookup gives the status and there’s nothing to calculate, so the plan is just <code>get_train_status</code> → <code>final_answer</code>.</p>',
        scene: {
          nodes: [
            { id: 'q1', label: 'Wanted back?', icon: '🎯', color: 'white', at: [-4.8, 0.8] },
            { id: 'q2', label: 'Data missing?', icon: '🔎', color: 'teal', at: [-1.6, 0.8] },
            { id: 'q3', label: 'Maths needed?', icon: '🧮', color: 'green', at: [1.6, 0.8] },
            { id: 'q4', label: 'Answer', icon: '💬', color: 'gold', at: [4.8, 0.8] },
            { id: 'plan', label: 'The plan', sub: '(empty)', icon: '📋', color: 'white', at: [0, -2.2], w: 3.4 },
          ],
          links: [
            { from: 'q1', to: 'q2' },
            { from: 'q2', to: 'q3' },
            { from: 'q3', to: 'q4' },
          ],
          flow: [
            { pulse: 'q1', say: '“Is train 12127 running late?” The user wants a status back.' },
            { from: 'q1', to: 'q2', token: '🚆', say: 'Missing: the live status. Most direct tool: get_train_status.' },
            { set: 'plan', sub: 'get_train_status' },
            { pulse: 'q3', say: 'Anything to calculate or convert? No, so no calculator.' },
            { from: 'q2', to: 'q4', token: '💬', say: 'Answer from the status: “Running 20 minutes late.”' },
            { set: 'plan', sub: 'status → answer', say: 'Two steps: needed, in order, cheap, nothing nobody asked for.' },
            { mark: 'plan', ok: true },
          ],
        },
      },
    ],
    check: {
      q: '“What’s a 15% tip on our ₹1,840 bill?” The agent can use web_search (250 tokens), calculator (20), send_email (30) and final_answer (15). Which plan is best?',
      options: [
        'web_search → calculator → final_answer',
        'calculator → final_answer',
        'final_answer → calculator',
        'calculator → send_email → final_answer',
      ],
      answer: 1,
      why: 'The bill is already in the request, so no data step is needed: calculate, then answer. Search wastes the budget, an unrequested email adds risk, and answering first leaves nothing to say.',
    },
  },
};
