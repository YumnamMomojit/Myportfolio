// Lessons for 🧠 Part 6 · Memory Vault. Each chapter's lesson is read before its challenge:
// steps of explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'context-window': {
    steps: [
      {
        title: 'The context is a small counter',
        text: `<p>Every time an agent takes a step, the model reads its whole <b>context window</b>: the instructions, the conversation and the tool results. That is <b>all it knows</b> at that moment. Anything left out is invisible to it.</p>
          <p>The window has a limit, and every token in it costs money and time <b>on every step</b>. Fill it with junk and the important parts get buried.</p>
          <p>Think of a chef’s counter. It holds only what the dish being cooked right now needs. Everything else waits in the pantry until it is wanted.</p>`,
        terms: [
          ['Context window', 'Everything the model reads in one step. Large, but limited.'],
          ['Token budget', 'How many tokens you let the context use, chosen for cost, speed and focus.'],
          ['Summary', 'A short version of old steps that keeps the useful facts and drops the rest.'],
        ],
        scene: {
          zones: [{ label: 'context window', at: [-2.6, 0.1], w: 5.2, h: 6.4, color: 'teal' }],
          nodes: [
            { id: 'rules', label: '📜 Instructions', color: 'white', at: [-2.6, 2.1], w: 4.2 },
            { id: 'goal', label: '🎯 Current goal', color: 'white', at: [-2.6, 0.7], w: 4.2 },
            { id: 'notes', label: '📝 Summary so far', color: 'white', at: [-2.6, -0.7], w: 4.2 },
            { id: 'recent', label: '🔧 Latest result', color: 'white', at: [-2.6, -2.1], w: 4.2 },
            { id: 'llm', label: 'LLM', sub: 'reads it all', icon: '🧠', color: 'gold', at: [2.8, 1.2] },
            { id: 'shelf', label: 'Storage', sub: 'logs, docs, files', icon: '🗄️', color: 'blue', shape: 'db', at: [2.8, -2.0], w: 2.8, h: 1.6 },
          ],
          flow: [
            { from: 'rules', to: 'llm', token: '📜', say: 'Each step, the model reads everything in its context window…' },
            { from: 'goal', to: 'llm', token: '🎯' },
            { from: 'notes', to: 'llm', token: '📝' },
            { from: 'recent', to: 'llm', token: '🔧', say: '…and nothing else. That is all it knows right now.' },
            { pulse: 'shelf', say: 'Big logs and documents wait outside, invisible until fetched.' },
            { from: 'shelf', to: 'recent', token: '📄', say: 'The agent fetches only the part the next step needs.' },
            { set: 'llm', sub: '₹ for every token', say: 'Every token in the window costs money and time, on every step.' },
          ],
        },
      },
      {
        title: 'Watch one: tidying a long run',
        text: `<p>Arun’s travel agent is on step 31 of planning his Kerala trip. Its context has grown to <b>90,000 tokens</b>, far over its 10,000-token budget, and every step is getting slow and expensive.</p>
          <p>So it tidies up. The <b>rules</b>, Arun’s <b>current request</b> and the <b>latest result</b> stay. Thirty raw steps become a short <b>summary</b> of what was found. From a 200-page guidebook it keeps only the <b>Munnar section</b>. A chat from last month about his phone bill is <b>dropped</b>.</p>
          <p>Now it fits, and nothing the next step needs was lost.</p>`,
        scene: {
          zones: [{ label: 'context window', at: [-2.7, 0.25], w: 7.2, h: 5.8, color: 'teal' }],
          nodes: [
            { id: 'rules', label: '📜 Rules', sub: 'keep · 800', color: 'gold', at: [-4.4, 1.9] },
            { id: 'req', label: '🎯 Request', sub: 'keep · 200', color: 'gold', at: [-1.0, 1.9] },
            { id: 'log', label: 'Earlier steps', sub: 'raw log · 25k', color: 'orange', at: [-4.4, 0.1] },
            { id: 'guide', label: 'Kerala guide', sub: '200 pages · 60k', color: 'orange', at: [-1.0, 0.1] },
            { id: 'chat', label: 'Old bill chat', sub: 'unrelated · 3k', color: 'grey', at: [-4.4, -1.7] },
            { id: 'result', label: '🔧 Latest result', sub: 'keep · 1.5k', color: 'teal', at: [-1.0, -1.7] },
            { id: 'meter', label: 'Token budget', sub: '90k / 10k', icon: '📏', color: 'white', at: [4.0, 0.1] },
          ],
          flow: [
            { pulse: 'meter', say: 'Step 31: the context holds <b>90k</b> tokens. The budget is 10k.' },
            { pulse: ['rules', 'req', 'result'], say: 'Rules, Arun’s request and the latest result: the next step needs them. Keep.' },
            { set: 'log', sub: 'summary · 1k', say: 'Thirty raw steps become a short <b>summary</b> of what was found.' },
            { set: 'guide', sub: 'Munnar part · 1.5k', say: 'From the 200-page guide, keep only the <b>Munnar section</b>.' },
            { hide: 'chat', say: 'Last month’s phone-bill chat has nothing to do with hotels. Drop it.' },
            { set: 'meter', sub: '5k / 10k', say: 'Now it fits, and every useful fact is still there.' },
            { mark: 'meter', ok: true },
          ],
        },
      },
      {
        title: 'Keep, shrink or drop',
        text: `<p>For every item in the context, ask: <b>does the next step need this?</b></p>
          <ul>
            <li><b>Keep</b>: the instructions and rules, the user’s current goal, key facts and the most recent results.</li>
            <li><b>Shrink</b>: old steps become a summary; a huge document becomes the few relevant pages, fetched when needed.</li>
            <li><b>Drop</b>: raw output that has already been used, and anything unrelated to the task.</li>
          </ul>
          <p>Two classic mistakes: cutting the rules or the goal to save space (the agent drifts off track), and keeping everything “just in case” (slow, costly and confusing). Long runs can automate the clean-up with <b>compaction</b> or by clearing old tool results.</p>`,
        scene: {
          nodes: [
            { id: 'item', label: 'Each item', icon: '📄', color: 'white', at: [-5.4, 0] },
            { id: 'q', label: 'Does the next\nstep need it?', icon: '❓', color: 'white', at: [-1.4, 0], w: 3.4, h: 1.5 },
            { id: 'keep', label: 'Keep', sub: 'word for word', icon: '✅', color: 'green', at: [4, 2.6] },
            { id: 'shrink', label: 'Shrink', sub: 'summary or excerpt', icon: '✂️', color: 'orange', at: [4, 0] },
            { id: 'drop', label: 'Drop', sub: 'noise, unrelated', icon: '🗑️', color: 'red', at: [4, -2.6] },
          ],
          links: [
            { from: 'item', to: 'q' },
            { from: 'q', to: 'keep' }, { from: 'q', to: 'shrink' }, { from: 'q', to: 'drop' },
          ],
          flow: [
            { from: 'item', to: 'q', token: '📜', say: 'A coding agent’s project rules: needed on the next step? Always.' },
            { from: 'q', to: 'keep', token: '📜', say: 'So they stay, word for word.' },
            { from: 'item', to: 'q', token: '🧾', say: 'A 3,000-line test log it has already read?' },
            { from: 'q', to: 'shrink', token: '🧾', say: 'Shrink it: keep the two failing tests and their errors.' },
            { from: 'item', to: 'q', token: '💬', say: 'Yesterday’s chat about a different project?' },
            { from: 'q', to: 'drop', token: '💬', say: 'Drop it. It only costs tokens and distracts.' },
            { pulse: ['keep', 'shrink', 'drop'], say: 'Keep, shrink or drop: ask it of every item, every few steps.' },
          ],
        },
      },
    ],
    check: {
      q: 'A support agent is on step 25 of a long case, and its context is nearly full. What should it shrink or drop first?',
      options: [
        'The company’s refund rules',
        'The customer’s current question',
        'The full text of 20 order-history pages it has already summarised',
        'The result of the order lookup it just ran',
      ],
      answer: 2,
      why: 'It has already pulled out what matters, so the raw pages are only cost and clutter. Rules, the current question and fresh results are exactly what the next step needs.',
    },
  },

  'memory-types': {
    steps: [
      {
        title: 'Two kinds of memory',
        text: `<p><b>Short-term memory</b> is whatever sits in the agent’s context window right now: this conversation and its tool results. When the session ends, it is gone.</p>
          <p><b>Long-term memory</b> lives <i>outside</i> the model, in a store such as a database. The agent saves useful things there, and in a later session it <b>retrieves</b> them and brings them back into the context.</p>
          <p>Like a student: the rough work on today’s whiteboard gets wiped at the end of class, but the notebook comes along every day.</p>`,
        terms: [
          ['Short-term memory', 'The current context: this conversation and its tool results.'],
          ['Long-term memory', 'A store outside the model that survives between sessions.'],
          ['Retrieve', 'Look up stored memories and put the relevant ones back into the context.'],
        ],
        scene: {
          zones: [
            { label: 'Monday’s context', at: [-4.6, 1.5], w: 3.6, h: 3.6, color: 'teal' },
            { label: 'Friday’s context', at: [4.6, 1.5], w: 3.6, h: 3.6, color: 'teal' },
          ],
          nodes: [
            { id: 'mon', label: 'Monday chat', sub: 'short-term', icon: '💬', color: 'blue', at: [-4.6, 1.0] },
            { id: 'fri', label: 'Friday chat', sub: 'empty context', icon: '💬', color: 'blue', at: [4.6, 1.0], hidden: true },
            { id: 'store', label: 'Memory store', sub: 'long-term', icon: '🗄️', color: 'gold', shape: 'db', at: [0, -2.2], w: 2.8, h: 1.6 },
          ],
          links: [{ from: 'mon', to: 'store' }, { from: 'store', to: 'fri' }],
          flow: [
            { pulse: 'mon', say: 'Monday: Arun mentions he is vegetarian. It sits in the short-term context.' },
            { from: 'mon', to: 'store', token: '🥦', say: 'The agent saves it to <b>long-term memory</b>, outside the model.' },
            { hide: 'mon', say: 'The session ends. The context, and everything in it, is gone.' },
            { show: 'fri', say: 'Friday: a brand-new session starts with an empty context.' },
            { from: 'store', to: 'fri', token: '🥦', say: 'The agent <b>retrieves</b> the preference and puts it back into context.' },
            { set: 'fri', sub: 'paneer tikka idea', say: '“How about paneer tikka?” No need to ask him again.' },
            { mark: 'fri', ok: true },
          ],
        },
      },
      {
        title: 'What earns a place in long-term memory',
        text: `<p>Long-term memory is for things that stay true and will help <b>next time</b>:</p>
          <ul>
            <li><b>Facts</b> about the user and their work: “Meera runs a tiffin service in Pune.”</li>
            <li><b>Preferences and standing instructions</b>: “keep replies short”, “always quote prices in ₹”.</li>
            <li><b>Episodes</b>, what happened before: “the last delivery failed because the address was incomplete.”</li>
          </ul>
          <p>Anything tied only to the task in front of you (drafts in progress, scratch work, raw results already used) stays <b>short-term</b> and disappears with the session. The test: <i>would the user want this remembered next week?</i></p>`,
        scene: {
          nodes: [
            { id: 'chat', label: 'Meera’s chat', icon: '💬', color: 'blue', at: [-5.6, 0] },
            { id: 'q', label: 'Useful next\nweek?', icon: '🤔', color: 'white', at: [-1.6, 0], w: 3.4, h: 1.5 },
            { id: 'long', label: 'Long-term', sub: 'saved to the store', icon: '🗄️', color: 'gold', shape: 'db', at: [4, 1.8], w: 2.8, h: 1.6 },
            { id: 'short', label: 'This session', sub: 'gone at the end', icon: '🕒', color: 'teal', at: [4, -1.8], w: 2.8 },
          ],
          links: [{ from: 'chat', to: 'q' }, { from: 'q', to: 'long' }, { from: 'q', to: 'short' }],
          flow: [
            { from: 'chat', to: 'q', token: '🥜', say: '“I’m allergic to peanuts.” Useful next week? Absolutely.' },
            { from: 'q', to: 'long', token: '🥜', say: 'A lasting <b>fact</b>: into long-term memory.' },
            { from: 'chat', to: 'q', token: '🍳', say: '“I like South Indian breakfasts.”' },
            { from: 'q', to: 'long', token: '🍳', say: 'A <b>preference</b>: long-term too.' },
            { from: 'chat', to: 'q', token: '🛒', say: 'Tonight’s shopping list?' },
            { from: 'q', to: 'short', token: '🛒', say: 'It only matters today, so it stays in the session.' },
            { from: 'chat', to: 'q', token: '📅', say: '“Last week’s biryani recipe was far too spicy.”' },
            { from: 'q', to: 'long', token: '📅', say: 'An <b>episode</b> worth recalling: next time, less chilli.' },
          ],
        },
      },
      {
        title: 'What is never stored',
        text: `<p>Some things must <b>never</b> go into memory, however handy they seem:</p>
          <ul>
            <li><b>Secrets</b>: passwords, PINs, API keys, card numbers, anything that unlocks something. A leaked memory store would hand them straight to an attacker.</li>
            <li><b>Other people’s private data</b> that the agent happened to see, like a classmate’s marks in a shared spreadsheet. It is not this user’s to keep.</li>
          </ul>
          <p>Long-term memory also needs the user’s <b>consent</b>: they should know what is remembered, and be able to see and delete it. When in doubt, store less.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'study helper', icon: '🤖', color: 'green', at: [-5.2, 0] },
            { id: 'guard', label: 'Memory filter', sub: 'secret? not theirs?', icon: '🛡️', color: 'white', at: [-1.2, 0], w: 3 },
            { id: 'store', label: 'Memory store', icon: '🗄️', color: 'gold', shape: 'db', at: [3.8, 1.6], w: 2.8, h: 1.6 },
            { id: 'bin', label: 'Never stored', icon: '🚫', color: 'red', at: [3.8, -1.8], w: 2.8 },
          ],
          links: [{ from: 'agent', to: 'guard' }, { from: 'guard', to: 'store' }, { from: 'guard', to: 'bin' }],
          flow: [
            { from: 'agent', to: 'guard', token: '🔑', say: 'The user types their Wi-Fi password so the agent can set up a printer.' },
            { from: 'guard', to: 'bin', token: '🔑', color: 'red', say: 'A secret. It is <b>never</b> written to memory.' },
            { from: 'agent', to: 'guard', token: '📊', say: 'A classmate’s marks, spotted in a shared spreadsheet.' },
            { from: 'guard', to: 'bin', token: '📊', color: 'red', say: 'Someone else’s private data: not this user’s to keep.' },
            { from: 'agent', to: 'guard', token: '⭐', say: '“Please remember: I like to study in the mornings.”' },
            { from: 'guard', to: 'store', token: '⭐', color: 'green', say: 'A preference the user asked to keep: saved, and visible to them.' },
            { mark: 'store', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A travel assistant is helping Kavya book a flight. Which of these belongs in long-term memory?',
      options: [
        'The seat map it is showing her right now',
        '“I always want a window seat”',
        'Her card’s CVV, so booking is faster next time',
        'Her friend’s phone number from a group booking',
      ],
      answer: 1,
      why: 'A standing preference helps on every future trip. The seat map is today’s work, the CVV is a secret, and the friend’s number isn’t Kavya’s data to keep.',
    },
  },

  'agentic-rag': {
    steps: [
      {
        title: 'Retrieval becomes a choice',
        text: `<p><b>RAG</b> (retrieval-augmented generation) means fetching relevant passages from your documents and giving them to the model, so it answers from real sources instead of memory.</p>
          <p><b>Classic RAG</b> is a fixed pipe: every question triggers the same search, the top few chunks are pasted in, and the model answers. <b>Agentic RAG</b> turns retrieval into a <b>tool</b> the agent decides about: <i>whether</i> to search, <i>where</i>, <i>with what words</i>, and whether the results are good enough.</p>
          <p>A vending machine gives everyone the same thing. A good librarian first works out what you actually need.</p>`,
        terms: [
          ['RAG', 'Retrieval-augmented generation: look up relevant text, then answer from it.'],
          ['Chunk', 'A small passage of a document, stored so it can be searched.'],
          ['Query', 'The words the agent searches with. It can rewrite them.'],
        ],
        scene: {
          nodes: [
            { id: 'cq', label: '“12 × 8?”', icon: '❓', color: 'white', at: [-5.0, 1.9] },
            { id: 'cs', label: 'Search step', sub: 'classic: always', icon: '🔎', color: 'grey', at: [-1.0, 1.9] },
            { id: 'ca', label: 'Answer', icon: '💬', color: 'teal', at: [3.2, 1.9] },
            { id: 'aq', label: '“12 × 8?”', icon: '❓', color: 'white', at: [-5.0, -1.9] },
            { id: 'ag', label: 'Agent', sub: 'agentic: decides', icon: '🤖', color: 'green', at: [-1.0, -1.9] },
            { id: 'aa', label: 'Answer', icon: '💬', color: 'teal', at: [3.2, -1.9] },
          ],
          links: [{ from: 'cq', to: 'cs' }, { from: 'cs', to: 'ca' }, { from: 'aq', to: 'ag' }, { from: 'ag', to: 'aa' }],
          flow: [
            { from: 'cq', to: 'cs', token: '🧮', say: 'Classic RAG: even “12 × 8?” triggers a document search.' },
            { from: 'cs', to: 'ca', token: '📄', say: 'Five unrelated chunks get pasted in: wasted tokens, muddled answer.' },
            { mark: 'cs', ok: false },
            { from: 'aq', to: 'ag', token: '🧮', say: 'Agentic RAG: the agent first asks, “Do I need to look this up?”' },
            { from: 'ag', to: 'aa', token: '💡', say: 'Simple maths? No search needed. It answers: 96.' },
            { mark: 'aa', ok: true },
            { set: 'ag', sub: 'searches when needed', say: 'For company facts or fresh data, it <b>does</b> search, on purpose.' },
          ],
        },
      },
      {
        title: 'Watch one: check, rewrite, retry',
        text: `<p>Rahul asks the HR assistant: <i>“Can I carry my unused leave into next year?”</i></p>
          <p>The agent decides this needs company policy, so it searches for “leave”. Back come three chunks about <b>sick leave</b>. A classic pipeline would answer from them anyway. The agent <b>checks relevance</b> first: none of them mention carrying leave over.</p>
          <p>So it <b>rewrites the query</b> to “carry forward unused annual leave”, searches again, finds the right clause, and answers by quoting it.</p>`,
        example: '<p>Retrieval failures are often <b>query</b> failures. Sharper words, a synonym or a narrower topic usually fix them, but only if the agent notices the results missed.</p>',
        scene: {
          nodes: [
            { id: 'user', label: 'Rahul', icon: '🙋', color: 'white', at: [-5.2, 0] },
            { id: 'agent', label: 'HR agent', sub: 'needs HR policy', icon: '🤖', color: 'green', at: [-1.0, 0], w: 2.9 },
            { id: 'docs', label: 'HR documents', sub: 'search_hr_docs', icon: '📚', color: 'gold', shape: 'db', at: [3.8, 0], w: 3, h: 1.6 },
          ],
          links: [{ from: 'user', to: 'agent', two: true }, { from: 'agent', to: 'docs', two: true }],
          flow: [
            { from: 'user', to: 'agent', token: '💬', say: 'Rahul asks whether unused leave carries over to next year.' },
            { set: 'agent', sub: 'query: “leave”', say: 'It needs company policy, so it searches for “leave”.' },
            { from: 'agent', to: 'docs', token: '🔎' },
            { from: 'docs', to: 'agent', token: '📄', color: 'red', say: 'Three chunks come back, all about <b>sick</b> leave.' },
            { set: 'agent', sub: 'relevant? no', say: 'It checks them: none mention carrying leave over.' },
            { set: 'agent', sub: 'query: carry forward', say: 'So it <b>rewrites the query</b> and searches again.' },
            { from: 'agent', to: 'docs', token: '🔎' },
            { from: 'docs', to: 'agent', token: '📄', color: 'green', say: 'Back comes the carry-forward clause. Relevant this time.' },
            { from: 'agent', to: 'user', token: '✅', say: 'It answers from that clause, and quotes it.' },
            { mark: 'user', ok: true },
          ],
        },
      },
      {
        title: 'Pick the right first move',
        text: `<p>Before searching, a good agent chooses its <b>first move</b>:</p>
          <ul>
            <li><b>Answer directly</b> for general knowledge or simple reasoning, like unit conversions.</li>
            <li><b>Search your documents</b> for facts that belong to your organisation: policies, prices, product details.</li>
            <li><b>Call a live tool</b> for things that change by the minute: stock levels, train delays, server status. Documents go stale.</li>
            <li><b>Ask a question</b> when the request is unclear: “Which booking do you mean?”</li>
          </ul>
          <p>And after any search, <b>judge the results</b> before answering. If they miss the point, refine the query and try again.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'first move?', icon: '🤖', color: 'green', at: [-3.4, 0] },
            { id: 'direct', label: '💡 Answer directly', color: 'teal', at: [3.0, 2.1], w: 3.6 },
            { id: 'docs', label: '📚 Search the docs', color: 'gold', at: [3.0, 0.7], w: 3.6 },
            { id: 'live', label: '📡 Live tool', color: 'blue', at: [3.0, -0.7], w: 3.6 },
            { id: 'ask', label: '❓ Ask the user', color: 'orange', at: [3.0, -2.1], w: 3.6 },
          ],
          links: [
            { from: 'agent', to: 'direct' }, { from: 'agent', to: 'docs' },
            { from: 'agent', to: 'live' }, { from: 'agent', to: 'ask' },
          ],
          flow: [
            { pulse: 'agent', say: 'Four requests arrive. The agent picks a first move for each.' },
            { from: 'agent', to: 'direct', token: '📐', say: '“How many grams in 2.5 kg?” Simple reasoning: answer directly.' },
            { from: 'agent', to: 'docs', token: '📚', say: '“What’s our late-fee rule?” Our own policy: search the documents.' },
            { from: 'agent', to: 'live', token: '📡', say: '“Is the 7:15 Pune train delayed?” It changes by the minute: live tool.' },
            { from: 'agent', to: 'ask', token: '❓', say: '“Can you move it to Friday?” Move what? Ask first.' },
            { pulse: ['direct', 'docs', 'live', 'ask'], say: 'A wrong first move wastes money or produces confident nonsense.' },
          ],
        },
      },
    ],
    check: {
      q: 'A shopper asks a store’s assistant: “Is the blue kurta in size M in stock at your Koregaon Park branch right now?” What should the agent do first?',
      options: [
        'Answer from what the model learned in training',
        'Call the live inventory tool',
        'Search the product catalogue documents',
        'Ask the shopper which kurta they mean',
      ],
      answer: 1,
      why: 'Stock changes all day, so only a live tool knows the answer now. Catalogue documents describe products, not today’s shelves, and the request is already specific enough.',
    },
  },

  'memory-assistant': {
    steps: [
      {
        title: 'Memory is a promise',
        text: `<p>An assistant that remembers you is wonderful, until it remembers the wrong things. A memory feature is a <b>promise</b> to the user, so you design it as a <b>policy</b> that answers four questions:</p>
          <ol>
            <li><b>What</b> do we store?</li>
            <li><b>What</b> do we refuse to store?</li>
            <li><b>How</b> do memories come back into a conversation?</li>
            <li><b>Who</b> controls them, and how long are they kept?</li>
          </ol>
          <p>Think of a good family tailor. They keep your measurements and favourite collar style, never your bank PIN, and they tear up your card if you ask.</p>`,
        terms: [
          ['Memory policy', 'The rules for what an assistant stores, recalls and deletes.'],
          ['Recall', 'Bringing stored memories back into the context for a new request.'],
          ['Retention', 'How long a memory is kept before it is deleted.'],
        ],
        scene: {
          layout: 'circle',
          nodes: [
            { id: 'chat', label: 'Conversation', sub: 'something useful', icon: '💬', color: 'blue' },
            { id: 'save', label: 'Write', sub: 'worth it? safe?', icon: '✍️', color: 'teal' },
            { id: 'store', label: 'Memory store', sub: 'outside the model', icon: '🗄️', color: 'gold', shape: 'db', w: 2.8, h: 1.6 },
            { id: 'recall', label: 'Recall', sub: 'only what’s relevant', icon: '🔍', color: 'green' },
            { id: 'user', label: 'User control', sub: 'see · edit · delete', icon: '🙋', color: 'white', at: [0, 0], w: 2.6 },
          ],
          links: [
            { from: 'chat', to: 'save', bend: -0.25 },
            { from: 'save', to: 'store', bend: -0.25 },
            { from: 'store', to: 'recall', bend: -0.25 },
            { from: 'recall', to: 'chat', bend: -0.25 },
          ],
          flow: [
            { from: 'chat', to: 'save', token: '💬', say: '<b>Write</b>: the policy decides what is worth keeping, and what never is.' },
            { from: 'save', to: 'store', token: '💾', say: 'Kept memories go to a store outside the model.' },
            { from: 'store', to: 'recall', token: '🔍', say: '<b>Recall</b>: later, only memories relevant to the new request come back…' },
            { from: 'recall', to: 'chat', token: '📌', say: '…into the context of the new conversation.' },
            { pulse: 'user', say: '<b>Control</b>: the user can see, edit and delete any of it, any time.' },
            { mark: 'user', ok: true },
          ],
        },
      },
      {
        title: 'Store a little, never secrets',
        text: `<p>There are two easy mistakes. <b>Store everything</b>, and the assistant becomes a creepy archive full of noise and risk. <b>Store nothing</b>, and the user has to repeat themselves forever.</p>
          <p>The sweet spot is <b>minimal and useful</b>: stable preferences, explicit “please remember this” requests, and lasting facts about the user’s work.</p>
          <p><b>Secrets are never stored, not even encrypted.</b> Encryption protects data sitting in storage, but a memory is decrypted whenever it is recalled into a prompt, where it can leak into a reply or a log. The safest secret is one you never kept: spot it and strip it out before anything is saved.</p>`,
        example: '<p>Priya says: “I work night shifts, so send reminders after 2 pm. My email password is…” Save the reminder preference. Strip the password out before saving anything.</p>',
        scene: {
          nodes: [
            { id: 'none', label: 'Store nothing', sub: 'user repeats self', icon: '🤷', color: 'grey', at: [-4.4, 1.9], w: 3 },
            { id: 'some', label: 'Useful, minimal', sub: 'prefs, facts, asks', icon: '⭐', color: 'green', at: [0, 1.9], w: 3 },
            { id: 'all', label: 'Store everything', sub: 'noise and risk', icon: '📦', color: 'red', at: [4.4, 1.9], w: 3 },
            { id: 'msg', label: 'Priya’s message', icon: '💬', color: 'blue', at: [-4.4, -1.9], w: 3 },
            { id: 'redact', label: 'Strip secrets', icon: '✂️', color: 'orange', at: [0, -1.9], w: 3 },
            { id: 'store', label: 'Memory store', icon: '🗄️', color: 'gold', shape: 'db', at: [4.4, -1.9], w: 2.8, h: 1.6 },
          ],
          links: [{ from: 'msg', to: 'redact' }, { from: 'redact', to: 'store' }],
          flow: [
            { pulse: 'none', say: 'Store nothing: the assistant never learns, and users repeat themselves.' },
            { pulse: 'all', say: 'Store everything: noise, cost and a huge privacy risk.' },
            { pulse: 'some', say: 'The sweet spot: a few useful, lasting things.' },
            { mark: 'some', ok: true },
            { from: 'msg', to: 'redact', token: '💬', say: 'Priya’s message holds a preference… and her email password.' },
            { pulse: 'redact', say: 'The password is cut out first: never stored, not even encrypted.' },
            { from: 'redact', to: 'store', token: '⏰', color: 'green', say: 'Only the reminder preference is saved.' },
            { mark: 'store', ok: true },
          ],
        },
      },
      {
        title: 'Recall only what helps now',
        text: `<p>Say the assistant holds 500 memories about Priya, and she asks: <i>“Suggest a quick lunch.”</i></p>
          <p>Pasting all 500 into every prompt would be slow and costly, and the unrelated ones (her car’s service date, her sister’s birthday) would distract the model. Instead, the assistant <b>searches</b> its store using the request, takes the few best matches, and keeps only the truly relevant ones: “vegetarian” and “no time to cook on weekdays”.</p>
          <p>Recall is retrieval, just like RAG: small, focused, and fresh for every request.</p>`,
        scene: {
          zones: [{ label: 'context', at: [3.4, -0.3], w: 4.6, h: 5.0, color: 'teal' }],
          nodes: [
            { id: 'req', label: '“Quick lunch?”', icon: '💬', color: 'blue', at: [-5.2, 1.8] },
            { id: 'store', label: 'Memory store', sub: '500 memories', icon: '🗄️', color: 'gold', shape: 'db', at: [-5.2, -1.6], w: 2.8, h: 1.6 },
            { id: 'search', label: 'Search', sub: 'by the request', icon: '🔍', color: 'green', at: [-1.4, 0.2] },
            { id: 'veg', label: '🥗 Vegetarian', color: 'white', at: [3.4, 1.0], w: 3.8, hidden: true },
            { id: 'busy', label: '⏱️ No time to cook', color: 'white', at: [3.4, -0.4], w: 3.8, hidden: true },
            { id: 'car', label: '🚗 Car service due', color: 'grey', at: [3.4, -1.8], w: 3.8, hidden: true },
          ],
          links: [
            { from: 'req', to: 'search' }, { from: 'store', to: 'search' },
            { from: 'search', to: 'veg' }, { from: 'search', to: 'busy' }, { from: 'search', to: 'car' },
          ],
          flow: [
            { from: 'req', to: 'search', token: '💬', say: 'Priya asks for a quick lunch idea. The request becomes a search.' },
            { from: 'store', to: 'search', token: '📚', say: 'Out of 500 memories, only the closest matches come back.' },
            { show: ['veg', 'busy'], say: '“Vegetarian” and “no time to cook” are relevant: into the context.' },
            { show: 'car', say: 'A weak match, her car’s service date, also comes back…' },
            { mark: 'car', ok: false, say: '…but it fails the relevance check.' },
            { hide: 'car', say: 'So it stays out. A small, focused context gives a better answer.' },
          ],
        },
      },
      {
        title: 'Users stay in control',
        text: `<p>Users must be able to <b>see every memory</b>, <b>edit</b> wrong ones and <b>delete</b> any of them. Hidden memory feels like surveillance, and a wrong memory causes wrong answers again and again.</p>
          <p>Decide <b>retention</b> too. No memory should outlive the user’s wishes: when they delete one, or close their account, it must really be gone, from the store, the search index and any copies. Deletion that only hides something is a broken promise.</p>
          <p>Minimal storage, no secrets, relevant recall and user control: that is memory people can trust.</p>`,
        scene: {
          zones: [{ label: 'memory store', at: [3.6, 0.2], w: 4.6, h: 5.6, color: 'gold' }],
          nodes: [
            { id: 'user', label: 'Priya', icon: '🙋', color: 'white', at: [-5.4, 0.2] },
            { id: 'panel', label: 'Memory page', sub: 'view · edit · delete', icon: '📋', color: 'green', at: [-1.6, 0.2], w: 2.9 },
            { id: 'm1', label: '🥗 Vegetarian', sub: 'kept', color: 'white', at: [3.6, 1.6], w: 3.6 },
            { id: 'm2', label: '🏠 Lives in Pune', sub: 'out of date', color: 'white', at: [3.6, 0], w: 3.6 },
            { id: 'm3', label: '✈️ Old trip plan', sub: 'not wanted', color: 'white', at: [3.6, -1.6], w: 3.6 },
          ],
          links: [
            { from: 'user', to: 'panel' },
            { from: 'panel', to: 'm1' }, { from: 'panel', to: 'm2' }, { from: 'panel', to: 'm3' },
          ],
          flow: [
            { from: 'user', to: 'panel', token: '👀', say: 'Priya opens her memory page and sees everything stored about her.' },
            { from: 'panel', to: 'm2', token: '✏️', say: 'One memory is out of date: she has moved. She fixes it.' },
            { set: 'm2', sub: 'now: Nagpur' },
            { from: 'panel', to: 'm3', token: '🗑️', say: 'Another she no longer wants. She deletes it…' },
            { hide: 'm3', say: '…and it is truly gone, from the store and every copy.' },
            { pulse: 'm1', say: 'What remains is accurate, wanted, and hers to control.' },
            { mark: 'panel', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A cooking assistant has 300 memories about Sanjay. He asks: “What can I make with leftover rice?” What should go into the prompt?',
      options: [
        'Only the few memories relevant to cooking, like “no onion or garlic”',
        'All 300 memories, so nothing is missed',
        'The 10 newest memories, whatever they are about',
        'None: memories are only for the settings page',
      ],
      answer: 0,
      why: 'Recall is retrieval: search with the request and keep only what helps. All 300 would cost tokens and distract the model, and the newest ones may have nothing to do with rice.',
    },
  },
};
