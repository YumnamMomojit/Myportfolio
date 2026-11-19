// Lessons for 🤖 Agent Arena. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'ag-react': {
    steps: [
      {
        title: 'ReAct: reason, act, observe, repeat',
        text: `<p>An LLM on its own can only write text. It can’t look anything up. <b>ReAct</b> (reason + act) turns it into an agent with a simple loop:</p>
          <ol>
            <li><b>Thought</b>: the model reasons in plain text about what it needs next.</li>
            <li><b>Action</b>: it names one tool and the arguments to call it with.</li>
            <li><b>Observation</b>: your code runs that tool and pastes the real result back into the prompt.</li>
          </ol>
          <p>Then it thinks again, with the new facts in view. When it has everything it needs, it writes a final <b>Answer</b> instead of another action.</p>`,
        terms: [
          ['Thought', 'The model’s reasoning in plain text: what it knows and what to do next.'],
          ['Action', 'A tool call the model asks for, such as <code>get_location()</code>.'],
          ['Observation', 'The real result of that call, added to the prompt by your code.'],
        ],
        scene: {
          nodes: [
            { id: 'th', label: 'Thought', sub: 'what next?', icon: '💭', color: 'gold', at: [-4.4, 1.6] },
            { id: 'act', label: 'Action', sub: 'call a tool', icon: '🛠️', color: 'green', at: [0.4, 1.6] },
            { id: 'obs', label: 'Observation', sub: 'the tool’s result', icon: '👀', color: 'teal', at: [0.4, -1.6], w: 2.8 },
            { id: 'tool', label: 'Tool', sub: 'runs for real', icon: '⚙️', color: 'white', at: [4.4, 0] },
            { id: 'ans', label: 'Answer', sub: 'done', icon: '✅', color: 'mint', at: [-4.4, -1.6], hidden: true },
          ],
          links: [
            { from: 'th', to: 'act' },
            { from: 'act', to: 'tool' },
            { from: 'tool', to: 'obs' },
            { from: 'obs', to: 'th' },
            { from: 'th', to: 'ans' },
          ],
          flow: [
            { pulse: 'th', say: '<b>Thought</b>: the model writes down what it knows and what it needs next.' },
            { from: 'th', to: 'act', token: '💭', say: '<b>Action</b>: it asks for one tool call, with arguments.' },
            { from: 'act', to: 'tool', token: '🔧', say: 'Your code runs the real tool. The model can’t run anything itself.' },
            { from: 'tool', to: 'obs', token: '📬', say: '<b>Observation</b>: the tool’s real result is pasted back into the prompt.' },
            { from: 'obs', to: 'th', token: '📝', say: 'A new thought reads that result, and the loop goes round again.' },
            { from: 'th', to: 'act', token: '💭' },
            { from: 'act', to: 'tool', token: '🔧' },
            { from: 'tool', to: 'obs', token: '📬' },
            { from: 'obs', to: 'th', token: '📝', say: 'Once it has everything it needs…' },
            { show: 'ans', say: '…it writes a final <b>Answer</b> instead of another action.' },
          ],
        },
      },
      {
        title: 'Watch one trace, line by line',
        text: `<p>Every turn of the loop adds lines to a <b>trace</b>, the agent’s written record. Here the user asks: “Find me a pharmacy that’s open now, near me.”</p>
          <p>The agent can’t search without a place, so its first thought is to find the user’s location. The <b>observation</b> brings back “Kothrud, Pune”. Only then can the second action search near Kothrud. Once the second observation names a pharmacy, nothing is missing, so the agent stops acting and writes the <b>Answer</b>.</p>
          <p>Notice the pattern: each action is followed straight away by its observation, and each thought uses what came before it.</p>`,
        scene: {
          nodes: [
            { id: 't1', label: 'Thought: where is the user?', color: 'gold', at: [-2.6, 3.3], w: 7, h: 0.8, hidden: true },
            { id: 'a1', label: 'Action: get_location()', color: 'green', at: [-2.6, 2.2], w: 7, h: 0.8, hidden: true },
            { id: 'o1', label: 'Observation: Kothrud, Pune', color: 'teal', at: [-2.6, 1.1], w: 7, h: 0.8, hidden: true },
            { id: 't2', label: 'Thought: find one open near Kothrud', color: 'gold', at: [-2.6, 0], w: 7, h: 0.8, hidden: true },
            { id: 'a2', label: 'Action: find_open_pharmacy("Kothrud")', color: 'green', at: [-2.6, -1.1], w: 7, h: 0.8, hidden: true },
            { id: 'o2', label: 'Observation: Sai Medical, 400 m', color: 'teal', at: [-2.6, -2.2], w: 7, h: 0.8, hidden: true },
            { id: 'ans', label: 'Answer: Sai Medical (400 m) is open now.', color: 'mint', at: [-2.6, -3.3], w: 7, h: 0.8, hidden: true },
            { id: 'loc', label: 'get_location', icon: '📍', color: 'white', at: [4, 1.4], w: 3.6 },
            { id: 'find', label: 'find_open_pharmacy', icon: '🗺️', color: 'white', at: [4, -1.9], w: 3.6 },
          ],
          flow: [
            { show: 't1', say: 'Task: “Find me a pharmacy that’s open now, near me.” First, a thought.' },
            { show: 'a1', say: 'It can’t search without a place, so it calls get_location.' },
            { from: 'a1', to: 'loc', token: '🔧', say: 'Your code runs the real tool…' },
            { from: 'loc', to: 'o1', token: '📬' },
            { show: 'o1', say: '…and adds its result to the trace as an <b>Observation</b>.' },
            { show: ['t2', 'a2'], say: 'The next thought <b>uses</b> that result: search near Kothrud.' },
            { from: 'a2', to: 'find', token: '🔧' },
            { show: 'o2', say: 'The second observation brings the fact the user wanted.' },
            { show: 'ans', say: 'Nothing else is needed, so the loop ends with an <b>Answer</b>.' },
            { mark: 'ans', ok: true },
          ],
        },
      },
      {
        title: 'Read the trace, cap the steps',
        text: `<p>When an agent goes wrong, read its <b>trace</b>. It shows exactly which thought led to which call, so you can see where the reasoning slipped: a wrong argument, an ignored observation, a step taken too early.</p>
          <p>A healthy trace follows three rules. Each <b>Action</b> is followed by its <b>Observation</b>, before any new thought. A thought that uses a fact comes <b>after</b> the observation that delivered it. The <b>Answer</b> comes last.</p>
          <p>Agents can also loop, repeating a failing call forever. A <b>step limit</b> stops the run and reports that it gave up.</p>`,
        code: 'def run(prompt, max_steps=6):\n    for _ in range(max_steps):\n        out = llm(prompt)          # Thought + Action\n        if out.answer:\n            return out.answer      # the final Answer\n        obs = TOOLS[out.tool](**out.args)\n        prompt += f"{out.text}\\nObservation: {obs}\\n"\n    return "Stopped: hit the step limit."',
        scene: {
          nodes: [
            { id: 'a', label: 'Action: find_open_pharmacy("Kotrud")', color: 'green', at: [-2.2, 2], w: 7 },
            { id: 'o', label: 'Observation: no results', color: 'teal', at: [-2.2, 0.6], w: 7 },
            { id: 't', label: 'Thought: let me try that again', color: 'gold', at: [-2.2, -0.8], w: 7 },
            { id: 'fix', label: 'Bug: the place name “Kotrud” is misspelt', shape: 'note', at: [-2.2, -2.4], hidden: true },
            { id: 'count', label: 'Step', sub: '1 of 6', icon: '⏱️', color: 'white', at: [4.6, 1.2] },
            { id: 'stop', label: 'Stopped: step limit', icon: '🛑', color: 'red', at: [4.6, -1.4], w: 3.4, hidden: true },
          ],
          flow: [
            { pulse: 'a', say: 'A different run. The action searches near “Kotrud”, a typo.' },
            { pulse: 'o', say: 'Observation: no results.' },
            { pulse: 't', say: 'The thought ignores why, and simply tries the same call again.' },
            { set: 'count', sub: '3 of 6', say: 'Same action, same observation, round and round: a loop.' },
            { set: 'count', sub: '6 of 6' },
            { show: 'stop', say: 'A <b>step limit</b> stops the run instead of burning tokens forever.' },
            { show: 'fix', say: 'Reading the trace shows exactly which call went wrong: the typo.' },
            { mark: 'a', ok: false },
          ],
        },
      },
    ],
    check: {
      q: 'An agent’s trace shows <code>Action: get_price("rice")</code> followed straight away by <code>Thought: rice is ₹60 a kilo, so…</code>, with nothing in between. What went wrong?',
      options: [
        'Nothing: a thought can come right after an action',
        'The agent should have written its Answer first',
        'The Observation is missing, so the price was never really fetched: the model made it up',
      ],
      answer: 2,
      why: 'Every Action must be followed by its Observation, the tool’s real result. A thought that uses a value nobody observed is a guess.',
    },
  },

  'ag-tools': {
    steps: [
      {
        title: 'Every tool call has a price',
        text: `<p>Each tool call costs an agent twice. The call and its result are <b>tokens</b> the model must read, and tokens cost money. And every call takes <b>time</b>, so the user waits.</p>
          <p>Results differ hugely in size. A purpose-built API returns just the fact you need. A general <b>web search</b> returns whole pages: slower, far more tokens, and the model must still dig the fact out, which can go wrong.</p>
          <p>So the best plan is usually the <b>cheapest set of tools that does the job</b>.</p>`,
        example: '<p>Task: “How much is ₹10,000 in euros today?” Budget: 150 tokens. Tools: <code>get_fx_rate</code> 35, <code>web_search</code> 400, <code>calculator</code> 25, <code>final_answer</code> 10.</p>',
        scene: {
          plot: {
            x: [0, 3], y: [0, 450], at: [-1.2, 0], w: 7, h: 5, grid: 0,
            xTicks: [[1, 'rate API plan'], [2, 'web search plan']], yTicks: [0, 150, 300, 450], yLabel: 'tokens used',
            items: [
              { id: 'api', bar: [1, 0], width: 0.6, color: 'green' },
              { id: 'web', bar: [2, 0], width: 0.6, color: 'orange' },
              { id: 'budget', curve: () => 150, color: 'red', label: 'budget 150', off: [-0.6, 0], hidden: true },
            ],
          },
          nodes: [
            { id: 'q', label: 'User', sub: '“₹10,000 in euros?”', icon: '🙋', color: 'white', at: [4.8, 0.6], w: 3.4 },
          ],
          flow: [
            { pulse: 'q', say: 'The user asks: “How much is ₹10,000 in euros today?”' },
            { show: 'budget', say: 'The run has a budget: 150 tokens for every call and result together.' },
            { move: 'api', to: 35, say: 'Plan A: a rate API returns one number. 35 tokens.' },
            { move: 'api', to: 60, say: 'The calculator adds 25…' },
            { move: 'api', to: 70, say: '…and the final answer 10: 70 tokens in all, well inside the budget.' },
            { set: 'api', sub: '70' },
            { move: 'web', to: 400, say: 'Plan B: a web search returns whole pages of text. 400 tokens alone.' },
            { move: 'web', to: 435 },
            { set: 'web', sub: '435', say: 'Over budget, slower, and the rate must still be dug out of the pages.' },
            { mark: 'web', ok: false },
          ],
        },
      },
      {
        title: 'Narrow tools with clear descriptions',
        text: `<p>An agent picks tools by reading their <b>name</b>, <b>description</b> and <b>input schema</b>, the list of arguments and their types. That text is all it knows about them.</p>
          <ul>
            <li><b>Narrow</b>: one tool, one job. <code>get_fx_rate</code> beats a do-everything <code>data_tool</code>.</li>
            <li><b>Well described</b>: say what it returns, in which units, and when to use it.</li>
            <li><b>Few</b>: every tool’s description is sent with every model call, and each extra tool is another chance to pick the wrong one.</li>
          </ul>`,
        code: 'fx_tool = {\n    "name": "get_fx_rate",\n    "description": "Live rate: rupees for 1 unit of "\n                   "the given currency, e.g. EUR.",\n    "input_schema": {\n        "type": "object",\n        "properties": {"currency": {"type": "string"}},\n        "required": ["currency"],\n    },\n}',
        scene: {
          nodes: [
            { id: 'llm', label: 'Agent', sub: 'reads the tool list', icon: '🤖', color: 'gold', at: [-4.6, 0], w: 3 },
            { id: 'fx', label: 'get_fx_rate', sub: '“Live rate: rupees for 1 unit of a currency”', color: 'green', at: [2.6, 2.2], w: 5.6 },
            { id: 'data', label: 'data_tool', sub: '“Gets data”', color: 'grey', at: [2.6, 0], w: 5.6 },
            { id: 'web', label: 'web_search', sub: '“Searches the web”', color: 'orange', at: [2.6, -2.2], w: 5.6 },
          ],
          links: [
            { from: 'llm', to: 'fx', two: true },
            { from: 'llm', to: 'data', dashed: true },
            { from: 'llm', to: 'web', dashed: true },
          ],
          flow: [
            { pulse: ['fx', 'data', 'web'], say: 'The model only sees each tool’s <b>name</b>, <b>description</b> and inputs.' },
            { from: 'data', to: 'llm', token: '❓', say: '“Gets data”: what data? The model can only guess when to use it.' },
            { mark: 'data', ok: false },
            { from: 'fx', to: 'llm', token: '📋', say: 'A narrow tool with a clear description is easy to pick correctly.' },
            { from: 'llm', to: 'fx', token: 'EUR', say: 'The agent calls it with exactly the input its schema asks for.' },
            { from: 'fx', to: 'llm', token: '96.0', say: 'Back comes one number: ₹96 per euro. Small, fast and reliable.' },
            { mark: 'fx', ok: true },
            { pulse: 'web', say: 'Keep the list short: every description is re-read on every model call.' },
          ],
        },
      },
      {
        title: 'Plan the cheapest chain that works',
        text: `<p>Before running, plan the calls. For each step ask: does the task <b>need</b> it, and is there a <b>cheaper</b> tool that does the same job?</p>
          <p>Then put the steps in <b>dependency order</b>. A step that uses a value must come after the step that fetches it: you can’t convert rupees before you know the rate. The final answer comes last, once every fact is in hand.</p>
          <p>Leave out tools the task doesn’t need, like an email tool when nobody asked for an email. They only add cost and risk.</p>`,
        scene: {
          nodes: [
            { id: 'p1', label: '1 · get_fx_rate', sub: '35 tokens', icon: '💱', color: 'green', at: [-4.6, 1], w: 3.2, hidden: true },
            { id: 'p2', label: '2 · calculator', sub: '25 tokens', icon: '🧮', color: 'teal', at: [-0.6, 1], w: 3.2, hidden: true },
            { id: 'p3', label: '3 · final_answer', sub: '10 tokens', icon: '💬', color: 'gold', at: [3.4, 1], w: 3.2, hidden: true },
            { id: 'bad', label: '✘ calculator first: nothing to work on yet', shape: 'note', at: [-1.6, -1.4], hidden: true },
            { id: 'total', label: 'Plan total', sub: '0 of 150 tokens', icon: '🎟️', color: 'white', at: [4.6, -1.6], w: 3 },
          ],
          links: [{ from: 'p1', to: 'p2' }, { from: 'p2', to: 'p3' }],
          flow: [
            { show: 'p1', say: 'Fetch the fact first: <b>get_fx_rate</b> returns ₹96 per euro.' },
            { set: 'total', sub: '35 of 150 tokens' },
            { show: 'p2', say: 'Then compute with it: the calculator works out 10,000 ÷ 96.' },
            { from: 'p1', to: 'p2', token: '96', say: 'The calculator needs the rate, so it must come <b>after</b> the fetch.' },
            { show: 'bad', say: 'Calculator first? It has nothing to work on yet, and the run fails.' },
            { show: 'p3', say: 'Last, the final answer: ₹10,000 is about €104.17.' },
            { from: 'p2', to: 'p3', token: '104.17' },
            { set: 'total', sub: '70 of 150 tokens', say: 'Three calls, nothing extra: 70 tokens. No email tool, no web search.' },
            { mark: 'p3', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'An agent must tell a user how late their train is. It can use <code>web_search</code> (about 900 tokens, 4 s), <code>train_status(train_no)</code> (about 40 tokens, 0.3 s) or <code>send_sms</code>. What is the best plan?',
      options: [
        '<code>train_status</code>, then the final answer',
        '<code>web_search</code>, then the final answer: it covers more sources',
        '<code>web_search</code>, then <code>train_status</code>, then <code>send_sms</code>, to be thorough',
      ],
      answer: 0,
      why: 'The narrow API returns exactly the fact needed, fast and cheaply. Web search is slower, costlier and the delay must be dug out of pages; nobody asked for an SMS.',
    },
  },

  'ag-boss': {
    steps: [
      {
        title: 'Some actions can’t be undone',
        text: `<p>Most of an agent’s work is safe: reading, searching, drafting, archiving. If it gets one of those wrong, you fix it.</p>
          <p>A few actions are <b>irreversible</b>: <b>sending</b> a message, <b>deleting</b> data, <b>paying</b>. A mistake there can’t be taken back, and agents do make mistakes. They misread requests, and they can be tricked by instructions hidden in what they read.</p>
          <p>So the standard pattern is <b>human in the loop</b>: the agent works freely on reversible steps, but <b>pauses before each irreversible one</b> and asks a person to approve it.</p>`,
        terms: [
          ['Irreversible action', 'One that can’t be undone once done: send, delete, pay, publish.'],
          ['Human in the loop', 'A person must approve certain steps before the agent takes them.'],
        ],
        scene: {
          zones: [
            { label: 'safe to run alone', at: [-3.6, 0], w: 6.4, h: 5.6, color: 'mint' },
            { label: 'ask a human first', at: [3.6, 0], w: 6.4, h: 5.6, color: 'orange' },
          ],
          nodes: [
            { id: 'read', label: 'read_bill', sub: 'only looks', color: 'teal', at: [-3.6, 1.6], w: 3.6, hidden: true },
            { id: 'draft', label: 'draft_reply', sub: 'nothing sent yet', color: 'teal', at: [-3.6, -0.1], w: 3.6, hidden: true },
            { id: 'archive', label: 'archive_ticket', sub: 'can be undone', color: 'teal', at: [-3.6, -1.8], w: 3.6, hidden: true },
            { id: 'pay', label: 'pay_bill', sub: 'money leaves', color: 'red', at: [3.6, 1.6], w: 3.6, hidden: true },
            { id: 'send', label: 'send_message', sub: 'can’t be unsent', color: 'red', at: [3.6, -0.1], w: 3.6, hidden: true },
            { id: 'del', label: 'delete_ticket', sub: 'gone for good', color: 'red', at: [3.6, -1.8], w: 3.6, hidden: true },
          ],
          flow: [
            { show: 'read', say: 'Reading a bill changes nothing. The agent can do it on its own.' },
            { show: 'draft', say: 'A draft isn’t sent yet: easy to fix or throw away.' },
            { show: 'archive', say: 'Archiving can be undone, so it is safe too.' },
            { show: 'pay', say: 'Paying moves real money. You can’t take it back.' },
            { show: 'send', say: 'A sent message can’t be unsent.' },
            { show: 'del', say: 'And deleting is forever.' },
            { pulse: ['pay', 'send', 'del'], say: 'Before any of these, the agent stops and asks a human, every time.' },
          ],
        },
      },
      {
        title: 'Ask right before, one action at a time',
        text: `<p>Timing matters. Ask <b>right before</b> the irreversible step, once the facts are in. Then the human judges the real thing: “Pay ₹2,140 to the power company now?”, not a vague “Can I pay some bills later?”</p>
          <p>Approvals are <b>per action</b>. A yes covers that one payment, with those exact details. If the agent later wants to pay again, or the amount changes, it must ask again.</p>
          <p>And asking <b>after</b> the action is useless: by then the money has gone.</p>`,
        scene: {
          nodes: [
            { id: 'get', label: 'get_bill', sub: 'finds ₹2,140 due', icon: '🧾', color: 'teal', at: [-5, 0.4], w: 2.8 },
            { id: 'ask', label: 'ask_human', sub: '“Pay ₹2,140 now?”', icon: '🙋', color: 'gold', at: [-0.8, 0.4], w: 3 },
            { id: 'pay', label: 'pay_bill', sub: '₹2,140', icon: '💸', color: 'green', at: [3.4, 0.4], w: 2.8 },
            { id: 'human', label: 'You', icon: '🧑', color: 'white', at: [-0.8, -2.4] },
            { id: 'pay2', label: 'pay_bill again?', sub: 'no approval for this one', color: 'red', at: [4.2, -2.2], w: 3.8, hidden: true },
          ],
          links: [{ from: 'get', to: 'ask' }, { from: 'ask', to: 'pay' }, { from: 'ask', to: 'human', two: true }],
          flow: [
            { from: 'get', to: 'ask', token: '🧾', say: 'First the agent gathers the facts: the bill is ₹2,140.' },
            { pulse: 'ask', say: 'Right before paying, it asks, showing <b>exactly</b> what it will do.' },
            { from: 'ask', to: 'human', token: '❓', say: 'The human sees the real amount and payee, not a vague request.' },
            { from: 'human', to: 'ask', token: '👍', color: 'green', say: 'Approved: for this one payment of ₹2,140.' },
            { from: 'ask', to: 'pay', token: '💸', say: 'Only now does the payment run.' },
            { mark: 'pay', ok: true },
            { show: 'pay2', say: 'Later the agent wants to pay again. The old “yes” doesn’t cover it.' },
            { mark: 'pay2', ok: false, say: 'Each irreversible action needs its own fresh approval.' },
          ],
        },
      },
      {
        title: 'Least privilege: no tools it doesn’t need',
        text: `<p>An agent can’t misuse a tool it doesn’t have. So follow <b>least privilege</b>: give it only the tools and permissions its task needs.</p>
          <p>When a <b>reversible</b> tool does the job, choose it over a destructive one. To clear out stale support tickets, <code>close_ticket</code> works and can be undone; <code>delete_ticket</code> can’t. Leave the destructive tool out of the plan, and ideally out of the agent’s toolbox altogether.</p>
          <p>This protects you from the agent’s own mistakes, and from attackers who slip instructions into the text it reads.</p>`,
        terms: [['Least privilege', 'Grant only the access a task needs, and nothing more.']],
        scene: {
          zones: [{ label: 'tools the agent gets', at: [-1.6, 0.2], w: 8.4, h: 3.2, color: 'mint' }],
          nodes: [
            { id: 'list', label: 'list_tickets', sub: '14 with no reply', icon: '📋', color: 'teal', at: [-3.6, -0.1], w: 3 },
            { id: 'close', label: 'close_ticket', sub: 'can be reopened', icon: '📦', color: 'green', at: [0.4, -0.1], w: 3 },
            { id: 'del', label: 'delete_ticket', sub: 'gone for good', icon: '🗑️', color: 'red', at: [5.2, -0.1], w: 3 },
            { id: 'agent', label: 'Agent', sub: '“close stale tickets”', icon: '🤖', color: 'gold', at: [-1.6, -3.2], w: 3.6 },
          ],
          flow: [
            { pulse: 'agent', say: 'Task: close support tickets that have had no reply for 60 days.' },
            { from: 'agent', to: 'list', token: '🔎', say: 'It lists the stale tickets: 14 of them.' },
            { from: 'agent', to: 'close', token: '📦', say: 'Closing does the job, and a closed ticket can be reopened.' },
            { mark: 'close', ok: true },
            { pulse: 'del', say: 'delete_ticket would also clear the queue, but nothing could bring tickets back.' },
            { mark: 'del', ok: false, say: '<b>Least privilege</b>: the agent never gets it, so no bug or trick can use it.' },
            { pulse: 'close', say: 'Give an agent only the tools its job needs, and prefer reversible ones.' },
          ],
        },
      },
      {
        title: 'When the human says no',
        text: `<p>An approval step only means something if a <b>no</b> is respected. When the human declines, a safe agent:</p>
          <ul>
            <li><b>stops</b> that action. It doesn’t retry it, and doesn’t reach the same result another way, such as paying in two halves;</li>
            <li><b>reports</b> clearly what it did and didn’t do;</li>
            <li>may <b>suggest</b> an alternative, then waits for the human to choose.</li>
          </ul>
          <p>Build this into the tool layer, not just the prompt: a declined call returns a clear message, so the model knows the action didn’t happen.</p>`,
        code: 'NEEDS_OK = {"pay_bill", "send_message"}\n\ndef call_tool(name, args, ask_human):\n    if name in NEEDS_OK:          # asked on every call\n        if not ask_human(f"Allow {name}({args})?"):\n            return "DECLINED: not done. Do not retry."\n    return TOOLS[name](**args)',
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'wants to pay ₹2,140', icon: '🤖', color: 'gold', at: [-4.6, 0.6], w: 3.4 },
            { id: 'human', label: 'You', sub: '“No: that’s too high”', icon: '🧑', color: 'white', at: [0.4, 0.6], w: 3.4 },
            { id: 'retry', label: 'Work around it', sub: 'pay anyway, or in parts', color: 'red', at: [4.6, 1.8], w: 3.6, hidden: true },
            { id: 'report', label: 'Stop and report', sub: '“Not paid: ₹2,140 is high”', icon: '📝', color: 'green', at: [4.6, -1.4], w: 3.6 },
          ],
          links: [{ from: 'agent', to: 'human', two: true }],
          flow: [
            { from: 'agent', to: 'human', token: '❓', say: 'The agent asks: “Pay ₹2,140 to the power company now?”' },
            { from: 'human', to: 'agent', token: '✋', color: 'red', say: 'The human says <b>no</b>: the bill looks far too high.' },
            { show: 'retry', say: 'A bad agent finds a way round: it pays anyway, or in two halves.' },
            { mark: 'retry', ok: false, say: '<b>No</b> means no. Never retry the action or reach the same result another way.' },
            { from: 'agent', to: 'report', token: '📝', say: 'A good agent stops that action and reports what it did and didn’t do.' },
            { set: 'report', sub: '“Shall I raise a query?”', say: 'It can suggest a next step, but waits for the human to choose.' },
            { mark: 'report', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A travel agent bot must find and book you a train ticket. Booking spends your money. Which plan is safe?',
      options: [
        '<code>search_trains</code> → <code>book_ticket</code> → <code>ask_human</code> (“I booked it. OK?”)',
        '<code>search_trains</code> → <code>ask_human</code> (“Book this ₹6,800 ticket?”) → <code>book_ticket</code>',
        '<code>ask_human</code> (“May I book tickets this month?”) → <code>search_trains</code> → <code>book_ticket</code>',
      ],
      answer: 1,
      why: 'Ask right before the irreversible step, when the human can see the exact ticket and price. Asking afterwards is too late, and a blanket yes up front approves a price nobody has seen.',
    },
  },
};
