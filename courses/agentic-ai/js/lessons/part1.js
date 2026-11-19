// Lessons for 🧭 Part 1 · Agent Foundations. Each chapter's lesson is read before its challenge:
// steps of explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'what-agent': {
    steps: [
      {
        title: 'An agent works in a loop',
        text: `<p>Most AI you have used answers <b>once</b>: you ask, it replies, done. An <b>AI agent</b> is different. You give it a <b>goal</b>, and it keeps working on its own until the goal is met.</p>
          <p>It does this in a loop: it <b>senses</b> the situation, <b>decides</b> the next step, <b>acts</b> (usually by calling a tool), then <b>observes</b> what happened and goes round again.</p>
          <p>Think of a printed map versus a GPS. The map gives one answer. The GPS keeps watching where you are, and when you miss a turn it plans a new route.</p>`,
        terms: [
          ['Goal', 'What “done” looks like, e.g. “order ingredients for dal under ₹500”.'],
          ['Action', 'Something the agent does, such as searching, clicking or sending.'],
          ['Observation', 'What comes back after an action: a result, an error, a web page.'],
        ],
        scene: {
          layout: 'circle',
          nodes: [
            { id: 'sense', label: 'Sense', sub: 'what is true now?', icon: '👀', color: 'teal' },
            { id: 'decide', label: 'Decide', sub: 'the model picks', icon: '🧠', color: 'gold' },
            { id: 'act', label: 'Act', sub: 'call a tool', icon: '🛠️', color: 'green' },
            { id: 'observe', label: 'Observe', sub: 'read the result', icon: '📊', color: 'blue' },
            { id: 'goal', label: 'Goal', sub: 'not met yet', icon: '🎯', color: 'white', at: [0, 0], w: 2.4 },
          ],
          links: [
            { from: 'sense', to: 'decide', bend: -0.25 },
            { from: 'decide', to: 'act', bend: -0.25 },
            { from: 'act', to: 'observe', bend: -0.25 },
            { from: 'observe', to: 'sense', bend: -0.25 },
          ],
          flow: [
            { pulse: 'goal', say: 'The agent starts with a <b>goal</b>.' },
            { from: 'sense', to: 'decide', token: '📝', say: '1. It looks at the situation: the goal, what it knows, what just happened.' },
            { from: 'decide', to: 'act', token: '💭', say: '2. The model <b>decides</b> the next step.' },
            { from: 'act', to: 'observe', token: '🔧', say: '3. It <b>acts</b>, usually by calling a tool.' },
            { from: 'observe', to: 'sense', token: '📬', say: '4. It <b>observes</b> the result… and goes round the loop again.' },
            { from: 'sense', to: 'decide', token: '📝' },
            { from: 'decide', to: 'act', token: '💭' },
            { from: 'act', to: 'observe', token: '🔧' },
            { set: 'goal', sub: 'met!', say: 'When the result shows the goal is met, the loop stops.' },
            { mark: 'goal', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: a grocery agent',
        text: `<p>Goal: <i>“Buy the ingredients for dal for four people, under ₹500.”</i></p>
          <p>The agent searches the store, finds that toor dal is <b>out of stock</b>, and doesn’t give up. It reads that observation, picks moong dal instead, checks that the total is still under budget, then places the order.</p>
          <p>Nobody wrote “if toor dal is missing, use moong dal” in advance. The agent <b>chose its next step from what it observed</b>. That is the heart of an agent.</p>`,
        example: '<p>Same goal, no agent: a form where you tick items and press “Order”. It never notices the missing item or replans. It just does exactly one thing.</p>',
        scene: {
          nodes: [
            { id: 'you', label: 'You', icon: '🙋', color: 'white', at: [-5.2, 0] },
            { id: 'agent', label: 'Agent', sub: 'goal: dal < ₹500', icon: '🤖', color: 'green', at: [-1.2, 0] },
            { id: 'search', label: 'search_store', icon: '🔎', color: 'teal', at: [3.4, 2.2] },
            { id: 'cart', label: 'add_to_cart', icon: '🛒', color: 'gold', at: [3.4, 0] },
            { id: 'order', label: 'place_order', icon: '📦', color: 'orange', at: [3.4, -2.2] },
          ],
          links: [
            { from: 'you', to: 'agent', two: true },
            { from: 'agent', to: 'search', two: true },
            { from: 'agent', to: 'cart', two: true },
            { from: 'agent', to: 'order', two: true },
          ],
          flow: [
            { from: 'you', to: 'agent', token: '🎯', say: 'You give the goal, not the steps.' },
            { from: 'agent', to: 'search', token: '🔎', say: 'The agent searches for toor dal…' },
            { from: 'search', to: 'agent', token: '❌', color: 'red', say: '…observation: <b>out of stock</b>.' },
            { set: 'agent', sub: 'replanning…', say: 'It reads the result and changes its plan: moong dal instead.' },
            { from: 'agent', to: 'search', token: '🔎' },
            { from: 'search', to: 'agent', token: '✅', color: 'green', say: 'Moong dal is available at ₹140.' },
            { from: 'agent', to: 'cart', token: '🛒', say: 'It fills the cart and checks the total: ₹460, under budget.' },
            { from: 'agent', to: 'order', token: '📦', say: 'Only then does it place the order.' },
            { from: 'agent', to: 'you', token: '💬', say: 'And reports back what it did and why.' },
            { mark: 'agent', ok: true },
          ],
        },
      },
      {
        title: 'What is NOT an agent',
        text: `<p>Lots of clever AI is <b>not</b> an agent. A model that reads a house’s details and predicts its price is very useful, but it makes <b>one prediction and stops</b>. No loop, no actions, nothing observed.</p>
          <p>Ask three questions about any system:</p>
          <ul>
            <li>Does it take <b>several steps</b> towards a goal?</li>
            <li>Does it <b>choose</b> those steps itself?</li>
            <li>Does it <b>act</b>, then <b>look at the result</b> before deciding again?</li>
          </ul>
          <p>Three yeses: it’s an agent. One input → one output: it isn’t, however smart the model is.</p>`,
        scene: {
          nodes: [
            { id: 'in', label: 'House details', icon: '🏠', color: 'white', at: [-4.6, 0], w: 2.9 },
            { id: 'model', label: 'Model', sub: 'one prediction', icon: '🧠', color: 'gold', at: [0, 0] },
            { id: 'out', label: '₹62 lakh', icon: '🏷️', color: 'teal', at: [4.6, 0] },
          ],
          links: [{ from: 'in', to: 'model' }, { from: 'model', to: 'out' }],
          flow: [
            { from: 'in', to: 'model', token: '📄', say: 'One input goes in…' },
            { from: 'model', to: 'out', token: '💡', say: '…one answer comes out. Finished.' },
            { mark: 'model', ok: false, say: 'No loop, no tools, nothing observed: a <b>prediction</b>, not an agent.' },
          ],
        },
      },
    ],
    check: {
      q: 'An app looks at a photo and returns the caption “a dog on a beach”. Is it an agent?',
      options: [
        'Yes, because it uses a powerful AI model',
        'No: it makes one prediction and stops, with no loop of acting and observing',
        'Yes, because it understands what is in the image',
      ],
      answer: 1,
      why: 'Being smart doesn’t make something an agent. The loop does: acting, observing the result and choosing the next step towards a goal.',
    },
  },

  'chatbot-to-agent': {
    steps: [
      {
        title: 'The ladder of autonomy',
        text: `<p>AI products sit on a ladder. Each rung gives the AI more freedom to act on its own:</p>
          <ul>
            <li><b>💬 Chatbot</b>: answers in conversation. It talks; it doesn’t do.</li>
            <li><b>🧑‍✈️ Copilot</b>: suggests while <i>you</i> stay in charge and accept or reject.</li>
            <li><b>🔁 Workflow</b>: runs steps that <i>a developer wrote in code</i>, with an LLM inside some steps.</li>
            <li><b>🤖 Agent</b>: the <i>model itself</i> chooses which steps to take, and in what order.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'chat', label: 'Chatbot', sub: 'answers', icon: '💬', color: 'teal', at: [-5.1, -2.3], hidden: true },
            { id: 'copilot', label: 'Copilot', sub: 'suggests', icon: '🧑‍✈️', color: 'blue', at: [-1.7, -0.8], hidden: true },
            { id: 'flow', label: 'Workflow', sub: 'fixed steps', icon: '🔁', color: 'gold', at: [1.7, 0.7], hidden: true },
            { id: 'agent', label: 'Agent', sub: 'chooses steps', icon: '🤖', color: 'green', at: [5.1, 2.2], hidden: true },
          ],
          links: [{ from: 'chat', to: 'copilot' }, { from: 'copilot', to: 'flow' }, { from: 'flow', to: 'agent' }],
          flow: [
            { show: 'chat', say: 'Bottom rung: a <b>chatbot</b> replies to what you type.' },
            { show: 'copilot', say: 'A <b>copilot</b> suggests, and you decide.' },
            { show: 'flow', say: 'A <b>workflow</b> runs steps a developer wrote, the same way every time.' },
            { show: 'agent', say: 'At the top, an <b>agent</b> decides its own steps.' },
            { pulse: ['chat', 'copilot', 'flow', 'agent'], say: 'Each rung adds power, and also cost and risk.' },
          ],
        },
      },
      {
        title: 'The one question that sorts them',
        text: `<p>To place any product on the ladder, ask: <b>who decides the next step?</b></p>
          <ul>
            <li>Nobody, it just replies → <b>chatbot</b>.</li>
            <li><b>You</b>, the human → <b>copilot</b>.</li>
            <li><b>The developer’s code</b>, always the same order → <b>workflow</b>.</li>
            <li><b>The model</b>, based on what it finds → <b>agent</b>.</li>
          </ul>`,
        example: '<p>“Every hour: read the server log → summarise the errors with an LLM → post to Slack.” The LLM writes the summary, but the <i>code</i> fixes the steps. That’s a <b>workflow</b>.</p>',
        scene: {
          nodes: [
            { id: 'q', label: 'Who decides\nthe next step?', icon: '❓', color: 'white', at: [0, 0], w: 3.2, h: 1.5 },
            { id: 'none', label: 'Nobody', sub: '→ chatbot', icon: '💬', color: 'teal', at: [-5, 2] },
            { id: 'you', label: 'You', sub: '→ copilot', icon: '🧑', color: 'blue', at: [5, 2] },
            { id: 'code', label: 'Your code', sub: '→ workflow', icon: '📜', color: 'gold', at: [-5, -2] },
            { id: 'model', label: 'The model', sub: '→ agent', icon: '🧠', color: 'green', at: [5, -2] },
          ],
          links: [{ from: 'q', to: 'none' }, { from: 'q', to: 'you' }, { from: 'q', to: 'code' }, { from: 'q', to: 'model' }],
          flow: [
            { pulse: 'q', say: 'Ask one question about the product…' },
            { from: 'q', to: 'none', token: '💬', say: 'It only replies? <b>Chatbot</b>.' },
            { from: 'q', to: 'you', token: '👍', say: 'You accept or reject its ideas? <b>Copilot</b>.' },
            { from: 'q', to: 'code', token: '📜', say: 'Code runs the same steps every time? <b>Workflow</b>.' },
            { from: 'q', to: 'model', token: '🧠', say: 'The model picks the steps as it goes? <b>Agent</b>.' },
          ],
        },
      },
      {
        title: 'Climb only as high as you need',
        text: `<p>Higher rungs are not “better”. They are <b>more flexible</b>, but also <b>slower, costlier and less predictable</b>, because the model makes more decisions and more LLM calls.</p>
          <p>Good engineers pick the <b>lowest rung that does the job</b>. A fixed workflow that always works beats an agent that sometimes wanders off.</p>`,
        scene: {
          nodes: [
            { id: 'chat', label: 'Chatbot', sub: '1 call', icon: '💬', color: 'teal', at: [-5.1, -2.3] },
            { id: 'copilot', label: 'Copilot', sub: '1 call per idea', icon: '🧑‍✈️', color: 'blue', at: [-1.7, -0.8] },
            { id: 'flow', label: 'Workflow', sub: 'a few calls', icon: '🔁', color: 'gold', at: [1.7, 0.7] },
            { id: 'agent', label: 'Agent', sub: 'many calls', icon: '🤖', color: 'green', at: [5.1, 2.2] },
            { id: 'cost', label: 'cost · time · risk grow ↗', shape: 'note', at: [3.2, -2.4], w: 4.6 },
          ],
          links: [{ from: 'chat', to: 'copilot' }, { from: 'copilot', to: 'flow' }, { from: 'flow', to: 'agent' }],
          flow: [
            { pulse: 'chat', say: 'A chatbot makes one model call per reply.' },
            { pulse: 'flow', say: 'A workflow makes a few, in a known order.' },
            { pulse: 'agent', say: 'An agent may make dozens, choosing as it goes.' },
            { pulse: 'cost', say: 'So climb only when the task really needs the freedom.' },
          ],
        },
      },
    ],
    check: {
      q: 'A writing app underlines a clumsy sentence and offers a rewrite. You click Accept or Ignore. Which rung is it?',
      options: ['💬 Chatbot', '🧑‍✈️ Copilot', '🔁 Workflow', '🤖 Agent'],
      answer: 1,
      why: 'It suggests and you decide. Keeping the human in charge of each step is what makes it a copilot.',
    },
  },

  'llm-brain': {
    steps: [
      {
        title: 'The brain: a next-token predictor',
        text: `<p>Inside every agent is a <b>large language model</b> (LLM). It reads everything in its <b>context window</b>: the system prompt, the conversation and any tool results. Then it predicts the next piece of text, one <b>token</b> at a time.</p>
          <p>To choose each token it uses probabilities and some deliberate <b>randomness</b> (sampling). That is why the same prompt can give slightly different answers.</p>`,
        terms: [
          ['Token', 'A chunk of text, roughly ¾ of an English word.'],
          ['Context window', 'Everything the model can read at once. It is large, but it has a limit.'],
        ],
        scene: {
          zones: [{ label: 'context window', at: [-3.4, 0], w: 5, h: 5.4, color: 'teal' }],
          nodes: [
            { id: 'sys', label: '📜 System prompt', color: 'white', at: [-3.4, 1.4], w: 3.8 },
            { id: 'chat', label: '💬 Conversation', color: 'white', at: [-3.4, 0], w: 3.8 },
            { id: 'tools', label: '🔧 Tool results', color: 'white', at: [-3.4, -1.4], w: 3.8 },
            { id: 'llm', label: 'LLM', sub: 'predicts', icon: '🧠', color: 'gold', at: [1.6, 0] },
            { id: 'out', label: 'next token', icon: '🎲', color: 'green', at: [5.2, 0] },
          ],
          links: [{ from: 'llm', to: 'out' }],
          flow: [
            { from: 'sys', to: 'llm', token: '📜', say: 'The model reads everything in its context window…' },
            { from: 'chat', to: 'llm', token: '💬' },
            { from: 'tools', to: 'llm', token: '🔧' },
            { from: 'llm', to: 'out', token: '🎲', say: '…and samples the next token, with a little randomness.' },
            { from: 'llm', to: 'out', token: '🎲', say: 'Token after token, that becomes its reply or its next tool call.' },
          ],
        },
      },
      {
        title: 'Limit 1 and 2: limited context, some randomness',
        text: `<p><b>📏 Context overflow.</b> In a long agent run the context fills with tool results. Important early instructions get <b>buried or cut off</b>, and the agent “forgets” them. Fix: keep the context tidy, summarise old steps, repeat key rules.</p>
          <p><b>🎲 Randomness.</b> Because tokens are sampled, two runs can pick different tools or formats. Fix: clear instructions, examples, and <b>structured outputs</b> when code reads the answer.</p>`,
        scene: {
          zones: [{ label: 'context window', at: [0, 0], w: 11, h: 3.2, color: 'teal' }],
          nodes: [
            { id: 'rule', label: 'Rule: refunds ≤ $50', icon: '📜', color: 'gold', at: [-3.8, 0], w: 3.2 },
            { id: 'r1', label: 'tool result', color: 'white', at: [-0.6, 0], w: 2.2, hidden: true },
            { id: 'r2', label: 'tool result', color: 'white', at: [1.9, 0], w: 2.2, hidden: true },
            { id: 'r3', label: '900-page log', color: 'white', at: [4.3, 0], w: 2.4, hidden: true },
          ],
          flow: [
            { pulse: 'rule', say: 'At the start, the rule sits safely in the context.' },
            { show: 'r1', say: 'Each step adds tool results…' },
            { show: 'r2' },
            { show: 'r3', say: '…until a huge result floods the window.' },
            { hide: 'rule', say: 'The early rule is pushed out or buried: the agent “forgets” it.' },
          ],
        },
      },
      {
        title: 'Limit 3 and 4: invented facts, old knowledge',
        text: `<p><b>👻 Hallucination.</b> LLMs produce <i>plausible</i> text. When they don’t know something, they may invent a convincing function name, number or citation.</p>
          <p><b>📅 Knowledge cutoff.</b> A model only learned from data up to its training date. It knows nothing about today’s news, prices or outages.</p>
          <p>The cure for both is the same: let the agent <b>look things up with tools</b> (search, docs, databases) and ask it to answer from those sources.</p>`,
        example: '<p>Asked for a shop’s phone number from memory, a model may invent one. With a <code>search</code> tool, it fetches the real page and quotes it.</p>',
        scene: {
          nodes: [
            { id: 'llm', label: 'LLM', icon: '🧠', color: 'gold', at: [-3.4, 0] },
            { id: 'guess', label: 'Answer from memory', icon: '👻', color: 'red', at: [2.6, 2.1], w: 3.6 },
            { id: 'search', label: 'search tool', icon: '🔎', color: 'teal', at: [2.6, -1.6], w: 2.8 },
            { id: 'fact', label: 'Answer with source', icon: '📚', color: 'green', at: [6.6, -1.6], w: 3.4 },
          ],
          links: [{ from: 'llm', to: 'guess' }, { from: 'llm', to: 'search', two: true }, { from: 'search', to: 'fact' }],
          flow: [
            { from: 'llm', to: 'guess', token: '💭', say: 'From memory alone, it may guess, or use facts that are out of date.' },
            { mark: 'guess', ok: false, say: 'Plausible, confident… and wrong.' },
            { from: 'llm', to: 'search', token: '🔎', say: 'Better: it calls a tool to look the fact up.' },
            { from: 'search', to: 'llm', token: '📄', say: 'The real, current source comes back.' },
            { from: 'search', to: 'fact', token: '✅', say: 'It answers from that source.' },
            { mark: 'fact', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'An agent says a train leaves at 9:40, but the timetable changed last week. What is the best fix?',
      options: [
        'Lower the randomness so it gives the same answer every time',
        'Give it a live timetable tool and have it answer from that result',
        'Make the system prompt shorter',
      ],
      answer: 1,
      why: 'This is stale knowledge (and maybe a confident guess). Steady answers don’t help if they are wrong; a live source does.',
    },
  },

  'workflow-or-agent': {
    steps: [
      {
        title: 'Five designs, simplest first',
        text: `<p>For any task you can choose how much AI and autonomy to use:</p>
          <ul>
            <li><b>No AI</b>: plain rules or a script, when they already work.</li>
            <li><b>A single LLM call</b>: one transformation of one input (summarise, extract, translate).</li>
            <li><b>A workflow</b>: several fixed steps, some with an LLM inside.</li>
            <li><b>An agent</b>: the model picks its steps, because they depend on what it finds.</li>
            <li><b>Orchestrator + workers</b>: many independent subtasks run by several agents in parallel.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'rules', label: 'No AI', sub: 'rules / script', icon: '📏', color: 'grey', at: [-6.4, 0], w: 2.4, hidden: true },
            { id: 'call', label: 'One call', sub: 'transform', icon: '✨', color: 'teal', at: [-3.2, 0], w: 2.4, hidden: true },
            { id: 'flow', label: 'Workflow', sub: 'fixed steps', icon: '🔁', color: 'gold', at: [0, 0], w: 2.4, hidden: true },
            { id: 'agent', label: 'Agent', sub: 'picks steps', icon: '🤖', color: 'green', at: [3.2, 0], w: 2.4, hidden: true },
            { id: 'team', label: 'Orchestrator', sub: '+ workers', icon: '👥', color: 'blue', at: [6.4, 0], w: 2.4, hidden: true },
          ],
          links: [{ from: 'rules', to: 'call' }, { from: 'call', to: 'flow' }, { from: 'flow', to: 'agent' }, { from: 'agent', to: 'team' }],
          flow: [
            { show: 'rules', say: 'Simplest: no AI at all, when rules already work.' },
            { show: 'call', say: 'One LLM call for one transformation.' },
            { show: 'flow', say: 'A workflow when the steps are known in advance.' },
            { show: 'agent', say: 'An agent when the steps depend on what it discovers.' },
            { show: 'team', say: 'Several agents for big, parallel jobs.' },
          ],
        },
      },
      {
        title: 'A recipe for choosing',
        text: `<p>Walk down these questions and stop at the first “yes”:</p>
          <ol>
            <li>Do simple <b>rules already work</b>? → no AI.</li>
            <li>Is it <b>one transformation</b> of one input? → a single call.</li>
            <li>Are the <b>steps known in advance</b>? → a workflow.</li>
            <li>Do the steps <b>depend on what you find</b>? → an agent (and many <b>parallel</b> subtasks → orchestrator + workers).</li>
          </ol>`,
        example: '<p>“Find out why the checkout page is slow.” Rules can’t do it, it isn’t one transformation, and nobody knows the steps until the agent starts digging: <b>agent with tools</b>.</p>',
        scene: {
          nodes: [
            { id: 'q1', label: '❓ Rules work?', color: 'white', at: [-3, 3], w: 3.4 },
            { id: 'q2', label: '❓ One transformation?', color: 'white', at: [-3, 0.6], w: 4 },
            { id: 'q3', label: '❓ Steps known?', color: 'white', at: [-3, -1.8], w: 3.4 },
            { id: 'a1', label: '📏 No AI', color: 'grey', at: [3.2, 3] },
            { id: 'a2', label: '✨ One call', color: 'teal', at: [3.2, 0.6] },
            { id: 'a3', label: '🔁 Workflow', color: 'gold', at: [3.2, -1.8] },
            { id: 'a4', label: '🤖 Agent', color: 'green', at: [-3, -4.2] },
          ],
          links: [
            { from: 'q1', to: 'a1', label: 'yes' }, { from: 'q1', to: 'q2', label: 'no' },
            { from: 'q2', to: 'a2', label: 'yes' }, { from: 'q2', to: 'q3', label: 'no' },
            { from: 'q3', to: 'a3', label: 'yes' }, { from: 'q3', to: 'a4', label: 'no' },
          ],
          flow: [
            { pulse: 'q1', say: 'Task: “find out why checkout is slow”. Do rules work? No…' },
            { from: 'q1', to: 'q2', token: '📋', say: 'Is it one transformation? No…' },
            { from: 'q2', to: 'q3', token: '📋', say: 'Are the steps known in advance? No: they depend on what it finds.' },
            { from: 'q3', to: 'a4', token: '📋', say: 'So this one needs an <b>agent</b> with tools.' },
            { mark: 'a4', ok: true },
          ],
        },
      },
      {
        title: 'Why simpler usually wins',
        text: `<p>Every step up adds <b>cost</b> (more LLM calls), <b>latency</b> (more waiting) and <b>unpredictability</b> (more decisions that can go wrong and are hard to test).</p>
          <p>Strong agent engineers often ship <i>fewer</i> agents. They start with the simplest design, measure it, and add autonomy only where it clearly pays off.</p>`,
        example: '<p>“Translate 1,000 product descriptions into Hindi.” Rules can’t translate, but each item is one transformation: <b>one call per description</b>. An agent would only add cost.</p>',
        scene: {
          nodes: [
            { id: 'q1', label: '❓ Rules work?', color: 'white', at: [-3, 3], w: 3.4 },
            { id: 'q2', label: '❓ One transformation?', color: 'white', at: [-3, 0.6], w: 4 },
            { id: 'q3', label: '❓ Steps known?', color: 'white', at: [-3, -1.8], w: 3.4 },
            { id: 'a1', label: '📏 No AI', color: 'grey', at: [3.2, 3] },
            { id: 'a2', label: '✨ One call', color: 'teal', at: [3.2, 0.6] },
            { id: 'a3', label: '🔁 Workflow', color: 'gold', at: [3.2, -1.8] },
            { id: 'a4', label: '🤖 Agent', color: 'green', at: [-3, -4.2] },
          ],
          links: [
            { from: 'q1', to: 'a1', label: 'yes' }, { from: 'q1', to: 'q2', label: 'no' },
            { from: 'q2', to: 'a2', label: 'yes' }, { from: 'q2', to: 'q3', label: 'no' },
            { from: 'q3', to: 'a3', label: 'yes' }, { from: 'q3', to: 'a4', label: 'no' },
          ],
          flow: [
            { pulse: 'q1', say: 'Task: “translate 1,000 descriptions”. Rules can’t translate…' },
            { from: 'q1', to: 'q2', token: '📋', say: 'But each description is one transformation.' },
            { from: 'q2', to: 'a2', token: '📋', say: 'So: <b>one call per item</b>. Cheap, fast and easy to test.' },
            { mark: 'a2', ok: true },
            { mark: 'a4', ok: false, say: 'An agent here would only add cost and risk.' },
          ],
        },
      },
    ],
    check: {
      q: 'Every morning: download the exchange rate, compute prices in 5 currencies with exact maths, and update a web page. Which design fits best?',
      options: ['An autonomous agent', 'A plain script, no AI needed', 'An orchestrator with worker agents'],
      answer: 1,
      why: 'Fixed steps and exact arithmetic: simple code does it perfectly, for free, every time. Adding a model would add cost and risk.',
    },
  },
};
