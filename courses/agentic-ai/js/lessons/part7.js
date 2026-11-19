// Lessons for 🤝 Part 7 · Multi-Agent Town. Each chapter's lesson is read before its challenge:
// steps of explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// three team sizes side by side, for comparing total times in not-multi
const team = (overhead) => ({
  nodes: [
    { id: 'tasks', label: 'Three 3-hour tasks', sub: overhead, icon: '📋', color: 'white', at: [0, 2.6], w: 3.8 },
    { id: 'one', label: '👤 1 agent', sub: 'total: ?', color: 'teal', at: [-4.2, -0.4] },
    { id: 'two', label: '👥 2 agents', sub: 'total: ?', color: 'blue', at: [0, -0.4] },
    { id: 'three', label: '👥 3 agents', sub: 'total: ?', color: 'purple', at: [4.2, -0.4] },
    { id: 'rule', label: 'busiest + overhead × extra', shape: 'note', at: [0, -2.5], w: 5 },
  ],
  links: [{ from: 'tasks', to: 'one' }, { from: 'tasks', to: 'two' }, { from: 'tasks', to: 'three' }],
});

export default {
  orchestrator: {
    steps: [
      {
        title: 'One planner, many workers',
        text: `<p>Some jobs are too big for one agent working step by step. In the <b>orchestrator-workers</b> pattern, one agent, the <b>orchestrator</b>, splits the job into subtasks and hands each one to a <b>worker</b> agent with the right skills and tools.</p>
          <p>The workers run <b>at the same time</b>, each on its own subtask. When they finish, the orchestrator combines their results into one answer.</p>
          <p>It works best when the subtasks are <b>independent</b>, so nobody waits for anybody else. Think of a wedding planner giving the caterer, the decorator and the photographer each their own job.</p>`,
        terms: [
          ['Orchestrator', 'The agent that plans, hands out subtasks and combines the results.'],
          ['Worker', 'An agent that does one subtask with its own skills and tools.'],
          ['In parallel', 'At the same time, so the waiting overlaps.'],
        ],
        scene: {
          nodes: [
            { id: 'job', label: 'Fest website', icon: '📦', color: 'white', at: [-4.4, 2.0] },
            { id: 'orch', label: 'Orchestrator', sub: 'splits & combines', icon: '🧑‍💼', color: 'gold', at: [0, 2.0], w: 2.8 },
            { id: 'out', label: 'Finished site', icon: '🎉', color: 'green', at: [4.4, 2.0] },
            { id: 'w1', label: '🎨 Designer', color: 'blue', at: [-3.6, -1.4] },
            { id: 'w2', label: '💻 Developer', color: 'purple', at: [0, -1.4] },
            { id: 'w3', label: '✍️ Copywriter', color: 'orange', at: [3.6, -1.4] },
          ],
          links: [
            { from: 'job', to: 'orch' }, { from: 'orch', to: 'out' },
            { from: 'orch', to: 'w1', two: true }, { from: 'orch', to: 'w2', two: true }, { from: 'orch', to: 'w3', two: true },
          ],
          flow: [
            { from: 'job', to: 'orch', token: '📦', say: 'A big job arrives: build a website for the college fest.' },
            { set: 'orch', sub: 'splitting…', say: 'The orchestrator splits it into independent subtasks.' },
            { from: 'orch', to: 'w1', token: '🎨', say: 'Posters go to the Designer…' },
            { from: 'orch', to: 'w2', token: '💻', say: '…web pages to the Developer…' },
            { from: 'orch', to: 'w3', token: '✍️', say: '…event write-ups to the Copywriter.' },
            { pulse: ['w1', 'w2', 'w3'], say: 'All three work <b>at the same time</b>.' },
            { from: 'w1', to: 'orch', token: '🖼️', say: 'Their results flow back…' },
            { from: 'w2', to: 'orch', token: '🌐' },
            { from: 'w3', to: 'orch', token: '📝' },
            { from: 'orch', to: 'out', token: '🎉', say: '…and the orchestrator combines them into one finished site.' },
          ],
        },
      },
      {
        title: 'Watch one: how long does it take?',
        text: `<p>Workers run in parallel, so the job is finished only when the <b>busiest</b> worker is done. On top of that, every extra worker adds <b>coordination overhead</b>: briefing them, waiting for messages, merging their results.</p>
          <p>This chapter uses a simple rule:</p>
          <p><b>total time = the busiest worker’s hours + overhead × (workers used − 1)</b></p>
          <p>The first worker is free of overhead. Each one you add costs a little extra time, whether or not it was really needed.</p>`,
        example: '<p>Designer: posters 2 h + logo 2 h = 4 h. Developer: pages 3 h + sign-up form 2 h = 5 h. Overhead is 1 h per extra worker. Total = 5 + 1 × (2 − 1) = <b>6 h</b>. One person doing all four tasks alone would need 9 h.</p>',
        scene: {
          nodes: [
            { id: 'orch', label: 'Orchestrator', icon: '🧑‍💼', color: 'gold', at: [-5.2, 0.1], w: 2.6 },
            { id: 'des', label: 'Designer', sub: 'load: 0 h', icon: '🎨', color: 'blue', at: [-1.0, 1.7] },
            { id: 'dev', label: 'Developer', sub: 'load: 0 h', icon: '💻', color: 'purple', at: [-1.0, -1.5] },
            { id: 'clock', label: 'Total time', sub: 'not run yet', icon: '⏱️', color: 'white', at: [3.8, 0.4], w: 2.8 },
            { id: 'rule', label: 'busiest + 1 h per extra', shape: 'note', at: [3.8, -2.0], w: 4.2 },
          ],
          links: [{ from: 'orch', to: 'des' }, { from: 'orch', to: 'dev' }],
          flow: [
            { from: 'orch', to: 'des', token: '🖼️', say: 'Posters (2 h) and a logo (2 h) go to the Designer.' },
            { set: 'des', sub: 'load: 4 h' },
            { from: 'orch', to: 'dev', token: '🌐', say: 'Pages (3 h) and a sign-up form (2 h) go to the Developer.' },
            { set: 'dev', sub: 'load: 5 h' },
            { pulse: ['des', 'dev'], say: 'They work in parallel, so the busiest worker sets the pace: 5 h.' },
            { pulse: 'rule', say: 'Add 1 h of overhead for the second worker.' },
            { set: 'clock', sub: '5 + 1 = 6 h', say: 'Total: 6 hours. One person alone would need 9.' },
            { mark: 'clock', ok: true },
          ],
        },
      },
      {
        title: 'Balance the load, count the cost',
        text: `<p>To finish sooner, look at the <b>busiest worker</b>. Only moving work off them helps; lightening anyone else changes nothing.</p>
          <ul>
            <li><b>Match skills.</b> Give each task to a worker who can do it. A <b>generalist</b> can do anything but may be slower: at half speed, a 3-hour task takes them 6 hours.</li>
            <li><b>Balance.</b> Spread the work so no one is far busier than the rest.</li>
            <li><b>Add a worker only if it pays.</b> Each new worker adds overhead, so it must cut the busiest load by <b>more</b> than that overhead.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'des', label: 'Designer', sub: 'load: 4 h', icon: '🎨', color: 'blue', at: [-4.2, 1.8] },
            { id: 'dev', label: 'Developer', sub: 'load: 5 h', icon: '💻', color: 'purple', at: [-4.2, -1.4] },
            { id: 'gen', label: 'Generalist', sub: '½ speed · 0 h', icon: '🧰', color: 'grey', at: [0, 0.2], hidden: true },
            { id: 'clock', label: 'Total time', sub: '5 + 1 = 6 h', icon: '⏱️', color: 'white', at: [4.2, 0.2], w: 2.8 },
          ],
          links: [{ from: 'dev', to: 'gen' }, { from: 'gen', to: 'clock' }],
          flow: [
            { pulse: 'dev', say: 'The Developer is busiest at 5 h. That number sets the total.' },
            { show: 'gen', say: 'Idea: add a half-speed Generalist to help.' },
            { from: 'dev', to: 'gen', token: '📝', say: 'Hand over the 2 h sign-up form. At half speed, it takes 4 h.' },
            { set: 'dev', sub: 'load: 3 h' },
            { set: 'gen', sub: '½ speed · 4 h' },
            { set: 'clock', sub: '4 + 2 = 6 h', say: 'Busiest is now 4 h, but overhead grew to 2 h. Still 6 h.' },
            { mark: 'gen', ok: false, say: 'No faster, and one more agent to pay for. Not worth it.' },
            { pulse: 'clock', say: 'A new worker must cut the busiest load by <b>more</b> than its overhead.' },
          ],
        },
      },
    ],
    check: {
      q: 'Worker A has 7 h of tasks and worker B has 3 h. Overhead is 1 h per extra worker. A 2-hour task on A could be done just as fast by B. If you move it, what is the total time?',
      options: ['10 h', '8 h', '6 h', '5 h'],
      answer: 2,
      why: 'Both loads become 5 h. Total = busiest (5 h) + 1 h overhead for the second worker = 6 h, down from 8 h. Taking work off the busiest worker is what saves time.',
    },
  },

  handoffs: {
    steps: [
      {
        title: 'The next agent starts blank',
        text: `<p>In a <b>handoff</b>, one agent passes unfinished work to another: a triage agent to a billing agent, a researcher to a writer. The second agent never saw the first one’s conversation. It knows <b>only what the handoff note says</b>.</p>
          <p>Think of nurses at shift change. The next nurse needs the patient’s condition, what was done, what is due next and any warnings, not a replay of the whole night.</p>
          <p>If something is missing from the note, the next agent will guess, ask again, or redo work.</p>`,
        terms: [
          ['Handoff', 'Passing a task from one agent to another, which carries on with it.'],
          ['Handoff note', 'A short, structured summary the next agent reads first.'],
          ['Shared state', 'A place both agents can read, like a file, ticket or database.'],
        ],
        scene: {
          zones: [
            { label: 'Agent A’s context', at: [-4.2, 0.6], w: 5.0, h: 6.0, color: 'teal' },
            { label: 'Agent B’s context', at: [4.6, 0.6], w: 4.0, h: 6.0, color: 'blue' },
          ],
          nodes: [
            { id: 'a', label: 'Triage agent', icon: '🤖', color: 'green', at: [-4.2, 1.6] },
            { id: 't1', label: '💬 30-turn chat', color: 'white', at: [-4.2, -0.1], w: 3.6 },
            { id: 't2', label: '🔍 Search results', color: 'white', at: [-4.2, -1.5], w: 3.6 },
            { id: 'note', label: 'Handoff note', icon: '📝', color: 'gold', at: [0.6, 0.4], w: 2.6 },
            { id: 'b', label: 'Billing agent', sub: 'knows: nothing yet', icon: '🤖', color: 'green', at: [4.6, 1.4], w: 2.8 },
          ],
          links: [{ from: 'a', to: 'note' }, { from: 'note', to: 'b' }],
          flow: [
            { pulse: ['t1', 't2'], say: 'Agent A’s context is full: a long chat and raw search results.' },
            { pulse: 'b', say: 'Agent B starts fresh. Its context is empty.' },
            { from: 'a', to: 'note', token: '📝', say: 'Agent A writes a short note: the goal, facts, progress, next step.' },
            { from: 'note', to: 'b', token: '📝', say: 'Only the note crosses over.' },
            { set: 'b', sub: 'knows: the note', say: 'Now B knows exactly what the note says. Nothing more.' },
            { pulse: ['t1', 't2'], say: 'Everything else stays behind. If it isn’t in the note, B can’t use it.' },
          ],
        },
      },
      {
        title: 'Watch one: a good handoff note',
        text: `<p>The triage agent has spent 30 turns with Imran, who was charged twice for one order. Now it hands over to the billing agent. A good note would fit on a postcard:</p>
          <ul>
            <li><b>Goal</b>: refund the duplicate ₹1,499 charge.</li>
            <li><b>Constraints</b>: refunds over ₹5,000 need a manager; reply within 24 hours.</li>
            <li><b>Done</b>: duplicate confirmed, with links to both payments.</li>
            <li><b>Open and next step</b>: which card to refund to; then start the refund.</li>
            <li><b>Key numbers</b>: the order ID, both payment IDs and the amount.</li>
          </ul>`,
        scene: {
          zones: [{ label: 'handoff note', at: [0, 0.25], w: 4.4, h: 6.7, color: 'gold' }],
          nodes: [
            { id: 'a', label: 'Triage agent', sub: '30 turns with Imran', icon: '🤖', color: 'green', at: [-5.2, 0] },
            { id: 'g1', label: '🎯 Goal', color: 'white', at: [0, 2.4], w: 3.8, h: 0.9, hidden: true },
            { id: 'g2', label: '📏 Constraints', color: 'white', at: [0, 1.2], w: 3.8, h: 0.9, hidden: true },
            { id: 'g3', label: '✅ Done + links', color: 'white', at: [0, 0], w: 3.8, h: 0.9, hidden: true },
            { id: 'g4', label: '❓ Open, next step', color: 'white', at: [0, -1.2], w: 3.8, h: 0.9, hidden: true },
            { id: 'g5', label: '🔢 Key numbers', color: 'white', at: [0, -2.4], w: 3.8, h: 0.9, hidden: true },
            { id: 'b', label: 'Billing agent', sub: 'waiting for note', icon: '🤖', color: 'green', at: [5.2, 0] },
          ],
          flow: [
            { show: 'g1', say: '<b>Goal</b>: refund Imran’s duplicate ₹1,499 charge.' },
            { show: 'g2', say: '<b>Constraints</b>: over ₹5,000 needs a manager; reply within a day.' },
            { show: 'g3', say: '<b>Done</b>: duplicate confirmed, with links to both payments.' },
            { show: 'g4', say: '<b>Open</b>: which card? <b>Next step</b>: start the refund.' },
            { show: 'g5', say: '<b>Key numbers</b>: order ID, payment IDs, amount.' },
            { from: 'a', to: 'b', token: '📝', say: 'A few hundred tokens instead of the whole 30-turn chat.' },
            { set: 'b', sub: 'can act at once', say: 'The billing agent can start straight away, with no questions.' },
            { mark: 'b', ok: true },
          ],
        },
      },
      {
        title: 'Leave out the bulk, link the rest',
        text: `<p>Three things do <b>not</b> belong in a handoff note:</p>
          <ul>
            <li><b>The whole transcript.</b> It is huge, and the key facts get buried in small talk.</li>
            <li><b>Raw intermediate results.</b> Pass the conclusion, not every page read along the way.</li>
            <li><b>The first agent’s scratch reasoning.</b> Its thinking out loud helped it; the next agent needs the decisions, and the rambling can even mislead.</li>
          </ul>
          <p>If a big item might be needed later, put it in <b>shared state</b> (a file, ticket or database both agents can read) and pass a <b>link</b>. The note stays short, and nothing is lost.</p>`,
        scene: {
          nodes: [
            { id: 'a', label: 'Agent A', icon: '🤖', color: 'green', at: [-5.2, 0.6] },
            { id: 'trash', label: '🗑️ Left out', sub: 'scratch thinking', color: 'grey', at: [-5.2, -2.4] },
            { id: 'note', label: 'Handoff note', sub: '~400 tokens', icon: '📝', color: 'gold', at: [-0.6, 1.8], w: 2.6 },
            { id: 'shared', label: 'Shared store', sub: 'chat, results', icon: '🗄️', color: 'blue', shape: 'db', at: [-0.6, -2.2], w: 2.8, h: 1.6 },
            { id: 'b', label: 'Agent B', icon: '🤖', color: 'green', at: [4.2, 0] },
          ],
          links: [
            { from: 'a', to: 'trash' }, { from: 'a', to: 'note' }, { from: 'a', to: 'shared' },
            { from: 'note', to: 'b' }, { from: 'b', to: 'shared', two: true },
          ],
          flow: [
            { from: 'a', to: 'trash', token: '💭', say: 'Scratch reasoning stays out: the next agent needs decisions, not musings.' },
            { from: 'a', to: 'shared', token: '📚', say: 'The full chat and raw results go to a shared store.' },
            { from: 'a', to: 'note', token: '🔗', say: 'The note gets the essentials, plus a <b>link</b> to the store.' },
            { from: 'note', to: 'b', token: '📝', say: 'Agent B reads the short note first…' },
            { from: 'b', to: 'shared', token: '🔗', say: '…and opens the store only when it needs a detail.' },
            { from: 'shared', to: 'b', token: '📄' },
            { mark: 'b', ok: true, say: 'A short note, and nothing lost.' },
          ],
        },
      },
    ],
    check: {
      q: 'A research agent hands a market study to a writer agent, who must draft a 2-page summary for the CEO by Friday. Which handoff note is best?',
      options: [
        'The full 50-turn research chat, so nothing is lost',
        'The goal, the Friday deadline and 2-page limit, key findings with source links, and open gaps',
        'Just the goal: “write a summary for the CEO”',
        'Every web page the researcher read, pasted in full',
      ],
      answer: 1,
      why: 'The writer knows only the note. It needs the goal, constraints, results and what is still open, kept compact with links for detail. Too little means guessing; too much buries the facts.',
    },
  },

  'review-vote': {
    steps: [
      {
        title: 'A panel of reviewers',
        text: `<p>One agent writes an answer, and several <b>reviewer</b> agents check it before it reaches the user. Each reviewer either passes it or <b>flags</b> a problem. (In a <b>debate</b>, agents also argue about the answer before deciding.)</p>
          <p>Then a <b>voting rule</b> decides: reject the answer if at least <b>k</b> reviewers flag it. With three reviewers:</p>
          <ul>
            <li><b>k = 1</b>: any single flag rejects it (cautious).</li>
            <li><b>k = 2</b>: a majority must flag it (balanced).</li>
            <li><b>k = 3</b>: all must flag it (permissive).</li>
          </ul>`,
        terms: [
          ['Flag', 'A reviewer saying “I see a problem here.”'],
          ['Threshold k', 'How many flags it takes to reject an answer.'],
          ['False reject', 'A good answer thrown away by mistake.'],
        ],
        scene: {
          nodes: [
            { id: 'writer', label: 'Writer agent', icon: '✍️', color: 'gold', at: [-5.4, 0.1] },
            { id: 'r1', label: 'Reviewer 1', icon: '🧐', color: 'blue', at: [-0.8, 2.4] },
            { id: 'r2', label: 'Reviewer 2', icon: '🧐', color: 'blue', at: [-0.8, 0.1] },
            { id: 'r3', label: 'Reviewer 3', icon: '🧐', color: 'blue', at: [-0.8, -2.2] },
            { id: 'rule', label: 'Rule: k = 2', sub: 'flags: 0', icon: '⚖️', color: 'white', at: [4.2, 0.1], w: 2.8 },
          ],
          links: [
            { from: 'writer', to: 'r1' }, { from: 'writer', to: 'r2' }, { from: 'writer', to: 'r3' },
            { from: 'r1', to: 'rule' }, { from: 'r2', to: 'rule' }, { from: 'r3', to: 'rule' },
          ],
          flow: [
            { from: 'writer', to: 'r1', token: '📄', say: 'The writer’s answer goes to three reviewers.' },
            { from: 'writer', to: 'r2', token: '📄' },
            { from: 'writer', to: 'r3', token: '📄' },
            { from: 'r1', to: 'rule', token: '🚩', color: 'red', say: 'Reviewer 1 flags a problem.' },
            { set: 'rule', sub: 'flags: 1' },
            { from: 'r2', to: 'rule', token: '✅', color: 'green', say: 'Reviewer 2 sees none.' },
            { from: 'r3', to: 'rule', token: '🚩', color: 'red', say: 'Reviewer 3 flags it too.' },
            { set: 'rule', sub: 'flags: 2 → reject', say: 'Two flags meet the rule k = 2, so the answer is rejected.' },
            { mark: 'rule', ok: false },
          ],
        },
      },
      {
        title: 'Every rule makes mistakes',
        text: `<p>Reviewers are not perfect. Sometimes they flag a good answer, and sometimes they miss a bad one. So the threshold is a <b>trade-off</b>:</p>
          <ul>
            <li><b>Lower k</b> (fewer flags needed): you catch more bad answers, but you also throw away more good ones.</li>
            <li><b>Higher k</b>: fewer good answers wasted, but more bad ones slip through.</li>
          </ul>
          <p>No setting is free. To compare rules, count both numbers for each one: bad answers caught, and good answers wrongly rejected.</p>`,
        example: '<p>Six answers, three reviewers. The bad ones got 3, 2 and 1 flags; the good ones got 2, 1 and 0. k = 1 catches all 3 bad but rejects 2 good. k = 2 catches 2 bad and rejects 1 good. k = 3 catches only 1 bad and rejects no good ones.</p>',
        scene: {
          nodes: [
            { id: 'answers', label: 'Six answers', sub: '3 bad · 3 good', icon: '📄', color: 'white', at: [0, 2.6], w: 3 },
            { id: 'k1', label: 'Cautious · k = 1', sub: 'reject on 1+ flags', color: 'orange', at: [-4.2, -0.3], w: 3.6 },
            { id: 'k2', label: 'Balanced · k = 2', sub: 'reject on 2+ flags', color: 'gold', at: [0, -0.3], w: 3.6 },
            { id: 'k3', label: 'Permissive · k = 3', sub: 'reject on 3 flags', color: 'green', at: [4.2, -0.3], w: 3.6 },
            { id: 'scale', label: 'catch more ◀ k ▶ waste fewer', shape: 'note', at: [0, -2.3], w: 5.2 },
          ],
          links: [{ from: 'answers', to: 'k1' }, { from: 'answers', to: 'k2' }, { from: 'answers', to: 'k3' }],
          flow: [
            { pulse: 'answers', say: 'Six answers: humans know three are bad and three are good.' },
            { from: 'answers', to: 'k1', token: '📄' },
            { set: 'k1', sub: 'catches 3, wastes 2', say: 'k = 1: every bad answer caught, but 2 good ones thrown away.' },
            { from: 'answers', to: 'k2', token: '📄' },
            { set: 'k2', sub: 'catches 2, wastes 1', say: 'k = 2: catches 2 bad, wastes 1 good.' },
            { from: 'answers', to: 'k3', token: '📄' },
            { set: 'k3', sub: 'catches 1, wastes 0', say: 'k = 3: wastes nothing, but catches only 1 bad answer.' },
            { pulse: 'scale', say: 'Lower k catches more. Higher k wastes less. Neither is free.' },
          ],
        },
      },
      {
        title: 'Match the rule to the stakes',
        text: `<p>Ask two questions: <b>what does a missed bad answer cost?</b> And <b>what does a wrongly rejected good answer cost?</b></p>
          <ul>
            <li><b>High stakes</b> (moving money, legal letters, safety instructions): a missed error is serious, while a false reject only means a retry or a human check. Use a low k.</li>
            <li><b>Low stakes</b> (product name ideas, casual captions): throwing away good work is the bigger waste. Use a higher k, but not so high that clear errors slip through.</li>
          </ul>
          <p>Also make reviewers <b>different</b>, with different instructions or models. Identical reviewers tend to make identical mistakes.</p>`,
        scene: {
          nodes: [
            { id: 'hs', label: 'Money transfer', sub: 'high stakes', icon: '💸', color: 'red', at: [-4.2, 1.8], w: 3 },
            { id: 'ls', label: 'Name ideas', sub: 'low stakes', icon: '💡', color: 'teal', at: [-4.2, -1.6], w: 3 },
            { id: 'k1', label: 'Reject on 1 flag', sub: 'cautious', icon: '🛑', color: 'orange', at: [2.2, 1.8], w: 3.2 },
            { id: 'k2', label: 'Reject on 2 of 3', sub: 'balanced', icon: '⚖️', color: 'gold', at: [2.2, -1.6], w: 3.2 },
          ],
          links: [{ from: 'hs', to: 'k1' }, { from: 'ls', to: 'k2' }],
          flow: [
            { pulse: 'hs', say: 'Moving money: one missed error could cost lakhs of rupees.' },
            { from: 'hs', to: 'k1', token: '🛑', say: 'So any single flag rejects it. A false reject costs only a recheck.' },
            { mark: 'k1', ok: true },
            { pulse: 'ls', say: 'Product name ideas: a weak one does little harm.' },
            { from: 'ls', to: 'k2', token: '⚖️', say: 'So reject only when most reviewers agree, and keep the good ideas.' },
            { mark: 'k2', ok: true },
            { pulse: ['k1', 'k2'], say: 'Same reviewers, different rules: the stakes decide.' },
          ],
        },
      },
    ],
    check: {
      q: 'Three reviewer agents check SQL commands before an agent runs them on the live customer database. One bad command could delete data; a wrongly blocked command just waits for a human. Which rule fits?',
      options: [
        'Reject only if all three reviewers flag it',
        'Reject if most reviewers flag it',
        'Reject if any one reviewer flags it',
        'Skip the review to save time',
      ],
      answer: 2,
      why: 'Missing a bad command is far worse than blocking a good one for a while. When misses are costly, reject on any flag and accept a few false rejects.',
    },
  },

  'not-multi': {
    steps: [
      {
        title: 'More agents are not free',
        text: `<p>It is tempting to throw a crowd of agents at every problem. But each extra agent needs its own <b>briefing</b> (context), <b>messages</b> back and forth, and its work must be <b>merged</b> with everyone else’s. That coordination costs time, tokens and money, and every message is a chance for a misunderstanding.</p>
          <p>Picture four friends writing one short email together. They will spend longer agreeing than one of them would spend simply writing it.</p>`,
        terms: [
          ['Coordination overhead', 'Time and tokens spent briefing, messaging and merging between agents.'],
          ['Tightly linked tasks', 'Tasks where each step needs the one before, so they can’t truly run apart.'],
        ],
        scene: {
          layout: 'circle',
          nodes: [
            { id: 'a1', label: 'Agent A', icon: '🤖', color: 'blue' },
            { id: 'a2', label: 'Agent B', icon: '🤖', color: 'purple' },
            { id: 'a3', label: 'Agent C', icon: '🤖', color: 'orange' },
            { id: 'a4', label: 'Agent D', icon: '🤖', color: 'teal' },
            { id: 'cost', label: 'Coordination', sub: 'time lost: 0 h', icon: '⏱️', color: 'white', at: [0, 0], w: 2.6 },
          ],
          links: [
            { from: 'a1', to: 'a2', bend: -0.25, two: true },
            { from: 'a2', to: 'a3', bend: -0.25, two: true },
            { from: 'a3', to: 'a4', bend: -0.25, two: true },
            { from: 'a4', to: 'a1', bend: -0.25, two: true },
          ],
          flow: [
            { pulse: ['a1', 'a2', 'a3', 'a4'], say: 'Four agents share one small job.' },
            { from: 'a1', to: 'a2', token: '📋', say: 'Each agent must be briefed with the context…' },
            { from: 'a2', to: 'a3', token: '💬', say: '…messages fly back and forth…' },
            { from: 'a3', to: 'a4', token: '💬' },
            { from: 'a4', to: 'a1', token: '🧩', say: '…and every piece must be merged and checked.' },
            { set: 'cost', sub: 'time lost: growing', say: 'All that coordination is time and tokens not spent on the job.' },
            { pulse: 'cost', say: 'Small, tightly linked jobs can drown in it.' },
          ],
        },
      },
      {
        title: 'Watch one: count the hours',
        text: `<p>Use the same rule as in the orchestrator chapter: <b>total = busiest agent + overhead × (agents − 1)</b>. Then simply try each team size.</p>
          <p>Three tasks of 3 hours each, with 1 hour of overhead per extra agent:</p>
          <ul>
            <li>1 agent: 9 h.</li>
            <li>2 agents: the busiest has 6 h, so 6 + 1 = 7 h.</li>
            <li>3 agents: 3 + 2 = <b>5 h</b>, the best here.</li>
          </ul>
          <p>Splitting pays off because the overhead is small compared with the work each new agent takes away.</p>`,
        scene: {
          ...team('overhead: 1 h each'),
          flow: [
            { pulse: 'tasks', say: 'Three tasks of 3 h each. Each extra agent adds 1 h.' },
            { from: 'tasks', to: 'one', token: '📋' },
            { set: 'one', sub: '9 h', say: 'One agent does all three: 9 h, with no overhead.' },
            { from: 'tasks', to: 'two', token: '📋' },
            { set: 'two', sub: '6 + 1 = 7 h', say: 'Two agents: the busiest has 6 h, plus 1 h overhead: 7 h.' },
            { from: 'tasks', to: 'three', token: '📋' },
            { set: 'three', sub: '3 + 2 = 5 h', say: 'Three agents: 3 h each, plus 2 h overhead: 5 h.' },
            { mark: 'three', ok: true, say: 'Cheap coordination, so splitting pays off here.' },
          ],
        },
      },
      {
        title: 'High overhead, smaller team',
        text: `<p>Same three 3-hour tasks, but now each extra agent costs <b>4 hours</b> of coordination, because the tasks are tightly linked and the agents keep checking each other’s work:</p>
          <ul>
            <li>1 agent: <b>9 h</b>, the best now.</li>
            <li>2 agents: 6 + 4 = 10 h.</li>
            <li>3 agents: 3 + 8 = 11 h.</li>
          </ul>
          <p>An extra agent helps only if it cuts the busiest load by <b>more than the overhead</b> it adds. As overhead grows, the best team shrinks. The best size can be one, all of them, or anything in between, so check every option instead of guessing.</p>`,
        scene: {
          ...team('overhead: 4 h each'),
          flow: [
            { pulse: 'tasks', say: 'Same tasks, but now each extra agent costs 4 h.' },
            { set: 'one', sub: '9 h', say: 'One agent: still 9 h.' },
            { set: 'two', sub: '6 + 4 = 10 h', say: 'Two agents: 6 + 4 = 10 h. Slower!' },
            { set: 'three', sub: '3 + 8 = 11 h', say: 'Three agents: 3 + 8 = 11 h. Slower still.' },
            { mark: 'one', ok: true, say: 'With high overhead, the single agent wins.' },
            { mark: 'three', ok: false },
            { pulse: 'rule', say: 'Extra agents help only if they save more than they cost.' },
          ],
        },
      },
      {
        title: 'When one agent wins',
        text: `<p>Multi-agent systems shine on <b>broad, parallel</b> work: researching ten unrelated companies at once, or checking many files independently. They struggle when tasks are <b>small</b> or <b>tightly linked</b>, where each step needs the last one’s output and the whole picture.</p>
          <p>A single agent is also <b>easier to debug</b> (one trace to read), <b>cheaper</b> (no repeated context for every agent) and has no handoffs where information can get lost.</p>
          <p>So start with one well-equipped agent, <b>measure</b> it, and add agents only where the numbers show a real gain.</p>`,
        scene: {
          nodes: [
            { id: 'task', label: 'New job', icon: '📥', color: 'white', at: [-5.8, 0.4], w: 2.2 },
            { id: 'q', label: 'Big, parallel,\nindependent?', icon: '❓', color: 'white', at: [-2.0, 0.4], w: 3.4, h: 1.5 },
            { id: 'many', label: 'Several agents', sub: 'measure the gain', icon: '👥', color: 'blue', at: [3.4, 2.0], w: 3 },
            { id: 'one', label: 'One agent', sub: 'start here', icon: '🤖', color: 'green', at: [3.4, -1.6], w: 3 },
          ],
          links: [
            { from: 'task', to: 'q' },
            { from: 'q', to: 'many', label: 'yes' }, { from: 'q', to: 'one', label: 'no' },
          ],
          flow: [
            { from: 'task', to: 'q', token: '📚', say: 'Job: research 12 unrelated suppliers. Big, parallel, independent?' },
            { from: 'q', to: 'many', token: '📚', say: 'Yes: several agents can each take a few, in parallel.' },
            { mark: 'many', ok: true },
            { from: 'task', to: 'q', token: '✉️', say: 'Job: write one careful reply to a customer complaint.' },
            { from: 'q', to: 'one', token: '✉️', say: 'Small and linked: one agent, one trace, no handoffs.' },
            { mark: 'one', ok: true },
            { pulse: 'one', say: 'When unsure, start with one agent and measure before adding more.' },
          ],
        },
      },
    ],
    check: {
      q: 'Six tasks take 1 hour each. Every extra agent adds 4 hours of coordination. Which team finishes first?',
      options: ['1 agent', '2 agents', '3 agents', '6 agents, one task each'],
      answer: 0,
      why: '1 agent: 6 h. 2 agents: 3 + 4 = 7 h. 3 agents: 2 + 8 = 10 h. 6 agents: 1 + 20 = 21 h. The overhead outweighs every saving, so one agent wins.',
    },
  },
};
