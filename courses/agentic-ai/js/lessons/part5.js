// Lessons for 🗺️ Part 5 · Planning Peaks, read before each challenge (scene format: shared/lesson.js).
export default {
  react: {
    steps: [
      {
        title: 'Think, act, look, repeat',
        text: `<p><b>ReAct</b> stands for <b>Reason + Act</b>. Instead of planning everything up front, the agent works in small loops:</p>
          <ul>
            <li><b>Thought</b>: what do I know, and what do I need next?</li>
            <li><b>Action</b>: call one tool, such as a search.</li>
            <li><b>Observation</b>: read what the tool sent back.</li>
          </ul>
          <p>Then a new thought, built on that observation, and round again. When it knows enough, it gives the <b>Answer</b>.</p>
          <p>A good doctor works like this: think about the symptoms, order a test, read the result, then decide what to do next.</p>`,
        terms: [
          ['Thought', 'The model’s reasoning, written out: what it knows and what it still needs.'],
          ['Observation', 'The tool’s result, added to the history before the next thought.'],
        ],
        scene: {
          nodes: [
            { id: 'thought', label: 'Thought', sub: 'what do I need?', icon: '💭', color: 'gold', at: [-4.2, 1.2] },
            { id: 'action', label: 'Action', sub: 'call a tool', icon: '🛠️', color: 'green', at: [0, 1.2] },
            { id: 'obs', label: 'Observation', sub: 'read the result', icon: '👀', color: 'blue', at: [4.2, 1.2] },
            { id: 'answer', label: '✅ Answer', sub: 'when it knows enough', color: 'teal', at: [-4.2, -2.6] },
          ],
          links: [
            { from: 'thought', to: 'action' },
            { from: 'action', to: 'obs' },
            { from: 'obs', to: 'thought', bend: 0.5 },
            { from: 'thought', to: 'answer' },
          ],
          flow: [
            { pulse: 'thought', say: '<b>Thought</b>: “I need X before I can answer.”' },
            { from: 'thought', to: 'action', token: '💭', say: '<b>Action</b>: it calls one tool to get X.' },
            { from: 'action', to: 'obs', token: '🔧', say: '<b>Observation</b>: the tool’s result comes back.' },
            { from: 'obs', to: 'thought', token: '📬', say: 'The next thought is built on what it just saw.' },
            { from: 'thought', to: 'action', token: '💭' },
            { from: 'action', to: 'obs', token: '🔧' },
            { from: 'obs', to: 'thought', token: '📬', say: 'Round again, as many times as it needs…' },
            { from: 'thought', to: 'answer', token: '✅', say: '…then the <b>Answer</b>, once the observations support it.' },
          ],
        },
      },
      {
        title: 'Watch one: booking a table',
        text: `<p>Kavya asks: <i>“Book a table for four at Café Arun tonight, around 8.”</i> The agent’s trace:</p>
          <ol>
            <li><b>Thought:</b> I should check whether 8 pm is free.</li>
            <li><b>Action:</b> <code>check_tables("8 pm")</code></li>
            <li><b>Observation:</b> fully booked.</li>
            <li><b>Thought:</b> 8 is out, so try 9 pm.</li>
            <li><b>Action:</b> <code>check_tables("9 pm")</code></li>
            <li><b>Observation:</b> a table for four is free.</li>
            <li><b>Action:</b> <code>book_table("9 pm")</code>, then <b>Observation:</b> confirmed.</li>
            <li><b>Answer:</b> “Booked for 9 pm, because 8 was full.”</li>
          </ol>
          <p>Nobody planned “try 9 pm” in advance. That thought came from the first observation.</p>`,
        scene: {
          nodes: [
            { id: 'user', label: 'Kavya', icon: '👩', color: 'white', at: [-5.6, 0] },
            { id: 'agent', label: 'Agent', sub: 'thinking…', icon: '🤖', color: 'gold', at: [-1.6, 0] },
            { id: 'check', label: 'check_tables', icon: '📅', color: 'teal', at: [3.4, 1.6] },
            { id: 'book', label: 'book_table', icon: '📌', color: 'green', at: [3.4, -1.6] },
          ],
          links: [
            { from: 'user', to: 'agent', two: true },
            { from: 'agent', to: 'check', two: true },
            { from: 'agent', to: 'book', two: true },
          ],
          flow: [
            { from: 'user', to: 'agent', token: '🎯', say: 'Goal: a table for four tonight, around 8.' },
            { set: 'agent', sub: 'is 8 pm free?', say: 'Thought: check whether 8 pm is free.' },
            { from: 'agent', to: 'check', token: '🕗', say: 'Action: check_tables(“8 pm”).' },
            { from: 'check', to: 'agent', token: '❌', color: 'red', say: 'Observation: fully booked.' },
            { set: 'agent', sub: 'try 9 pm', say: 'Thought, built on that result: try 9 pm instead.' },
            { from: 'agent', to: 'check', token: '🕘' },
            { from: 'check', to: 'agent', token: '✅', color: 'green', say: 'Observation: a table for four is free at 9.' },
            { from: 'agent', to: 'book', token: '📌', say: 'Action: book_table(“9 pm”). Observation: confirmed.' },
            { from: 'agent', to: 'user', token: '💬', say: 'Answer: “Booked for 9 pm, because 8 was full.”' },
            { mark: 'agent', ok: true },
          ],
        },
      },
      {
        title: 'Reading a trace: three rules',
        text: `<p>To put any ReAct trace in order, use three rules:</p>
          <ul>
            <li><b>Every Action is followed straight away by its Observation.</b> The observation is that tool’s reply, so nothing comes between them.</li>
            <li><b>A Thought can only use what has already been observed.</b> You can’t compare two prices until both have come back.</li>
            <li><b>The Answer comes last</b>, once the observations support it.</li>
          </ul>
          <p>Not every action needs its own thought first: an agent may run two lookups back to back. But it never answers before it has looked.</p>`,
        example: '<p>Wrong order: “Thought: Shop B is cheaper” before either price was fetched. That isn’t reasoning, it’s a guess.</p>',
        scene: {
          nodes: [
            { id: 't1', label: 'Thought', sub: 'need the fee', icon: '💭', color: 'gold', at: [-6.4, 0.8] },
            { id: 'a1', label: 'Action', sub: 'get_fee()', icon: '🛠️', color: 'green', at: [-3.2, 0.8] },
            { id: 'o1', label: 'Observation', sub: '₹40', icon: '👀', color: 'blue', at: [0, 0.8] },
            { id: 't2', label: 'Thought', sub: 'within budget', icon: '💭', color: 'gold', at: [3.2, 0.8] },
            { id: 'ans', label: 'Answer', sub: '“Yes, order it”', icon: '✅', color: 'teal', at: [6.4, 0.8] },
            { id: 'bad', label: 'Answer too early', sub: 'before any result', color: 'red', at: [-1.6, -2], w: 3.4, hidden: true },
          ],
          links: [{ from: 't1', to: 'a1' }, { from: 'a1', to: 'o1' }, { from: 'o1', to: 't2' }, { from: 't2', to: 'ans' }],
          flow: [
            { pulse: 't1', say: 'Thought: “I need the delivery fee.”' },
            { from: 't1', to: 'a1', token: '💭' },
            { from: 'a1', to: 'o1', token: '🔧', say: 'An Action is followed <b>straight away</b> by its Observation.' },
            { from: 'o1', to: 't2', token: '📬', say: 'The next Thought uses only what has been observed.' },
            { from: 't2', to: 'ans', token: '✅', say: 'The <b>Answer</b> comes last.' },
            { show: 'bad', say: 'An answer before the observation is just a guess.' },
            { mark: 'bad', ok: false },
          ],
        },
      },
    ],
    check: {
      q: 'A trace so far reads: “Thought: I need tomorrow’s forecast for Shillong.” then “Action: get_forecast(Shillong)”. What comes next?',
      options: [
        'Answer: take an umbrella',
        'Observation: 80% chance of rain',
        'Thought: it will probably rain',
        'Action: get_forecast(Shillong) again',
      ],
      answer: 1,
      why: 'An action is always followed by its observation, the tool’s reply. Only after seeing it can the agent think about it or answer.',
    },
  },

  'plan-execute': {
    steps: [
      {
        title: 'Plan first, then execute',
        text: `<p>ReAct decides one step at a time. <b>Plan-and-execute</b> splits the job in two:</p>
          <ol>
            <li>A <b>planner</b> (an LLM call) writes the whole plan up front: a list of tasks and, for each task, which others must be done first.</li>
            <li>An <b>executor</b> works through the plan, running each task only when it is <b>ready</b>.</li>
          </ol>
          <p>It’s like cooking from a recipe card: you read the whole card before you light the stove, and you can’t fry onions you haven’t chopped.</p>`,
        terms: [
          ['Dependency', 'A task that must finish before another can start (a prerequisite).'],
          ['Ready', 'A task whose prerequisites are all done, so it can run now.'],
        ],
        scene: {
          nodes: [
            { id: 'goal', label: 'Goal', sub: 'dinner for four', icon: '🎯', color: 'white', at: [-5.6, 0] },
            { id: 'planner', label: 'Planner', sub: 'writes the plan', icon: '🧠', color: 'gold', at: [-2, 0] },
            { id: 'plan', label: 'Plan', sub: 'tasks + needs', icon: '📋', color: 'white', at: [1.6, 0] },
            { id: 'exec', label: 'Executor', sub: 'runs ready tasks', icon: '⚙️', color: 'green', at: [5.2, 0] },
          ],
          links: [{ from: 'goal', to: 'planner' }, { from: 'planner', to: 'plan' }, { from: 'plan', to: 'exec' }],
          flow: [
            { from: 'goal', to: 'planner', token: '🎯', say: 'The planner gets the goal…' },
            { from: 'planner', to: 'plan', token: '📝', say: '…and writes the whole plan first: tasks and their dependencies.' },
            { from: 'plan', to: 'exec', token: '1️⃣', say: 'The executor runs a task once its prerequisites are done.' },
            { from: 'plan', to: 'exec', token: '2️⃣' },
            { from: 'plan', to: 'exec', token: '3️⃣', say: 'One by one, until the goal task is finished.' },
            { set: 'exec', sub: 'goal reached' },
            { mark: 'exec', ok: true, say: 'A written plan is easy to show, check and retry.' },
          ],
        },
      },
      {
        title: 'Watch one: dinner tonight',
        text: `<p>Goal: <b>serve rajma chawal</b>. The planner writes:</p>
          <ul>
            <li>Soak the rajma (needs nothing)</li>
            <li>Chop onions (needs nothing)</li>
            <li>Cook the rajma (needs soaked rajma <b>and</b> chopped onions)</li>
            <li>Make rice (needs nothing)</li>
            <li>Serve (needs cooked rajma <b>and</b> rice)</li>
            <li>Polish the silverware (needs nothing)</li>
          </ul>
          <p>Soaking, chopping and rice are ready at once. Cooking waits for <i>both</i> its prerequisites. Serving runs last. And polishing the silver? It doesn’t lead to the goal, so a good executor skips it.</p>`,
        scene: {
          nodes: [
            { id: 'soak', label: 'Soak rajma', icon: '💧', color: 'white', at: [-4.8, 2.4] },
            { id: 'chop', label: 'Chop onions', icon: '🧅', color: 'white', at: [-4.8, 0] },
            { id: 'rice', label: 'Make rice', icon: '🍚', color: 'white', at: [-4.8, -2.4] },
            { id: 'cook', label: 'Cook rajma', icon: '🍲', color: 'white', at: [0, 1.2] },
            { id: 'serve', label: 'Serve dinner', icon: '🎯', color: 'gold', at: [4.8, 0] },
            { id: 'polish', label: 'Polish silver', icon: '🥄', color: 'grey', at: [0, -3.4] },
          ],
          links: [
            { from: 'soak', to: 'cook' }, { from: 'chop', to: 'cook' },
            { from: 'cook', to: 'serve' }, { from: 'rice', to: 'serve' },
          ],
          flow: [
            { pulse: 'serve', say: 'Goal: serve dinner. Arrows show what each task needs first.' },
            { mark: 'soak', ok: true, say: 'Soaking and chopping need nothing: both are ready at once.' },
            { mark: 'chop', ok: true },
            { from: 'soak', to: 'cook', token: '✅' },
            { from: 'chop', to: 'cook', token: '✅', say: 'Cooking waits for <b>both</b> its prerequisites, then runs.' },
            { mark: 'cook', ok: true },
            { mark: 'rice', ok: true, say: 'Rice depends on nothing, so it could run at any time.' },
            { from: 'rice', to: 'serve', token: '🍚' },
            { mark: 'serve', ok: true, say: 'With rajma and rice done, serving runs last.' },
            { mark: 'polish', ok: false, say: 'Polishing silver doesn’t lead to the goal: skip it.' },
          ],
        },
      },
      {
        title: 'How to run any plan',
        text: `<p>Four rules for executing a plan well:</p>
          <ol>
            <li><b>Work backwards from the goal.</b> Follow its arrows back: those tasks are needed. Anything else is wasted effort.</li>
            <li><b>Run only ready tasks.</b> A task runs when <i>every</i> prerequisite is done, not just one of them.</li>
            <li><b>Independent tasks can go in any order</b>, or even in parallel.</li>
            <li><b>Never redo a finished task.</b></li>
          </ol>
          <p>A written plan is easy to show a human, estimate and retry. Its weakness: it can go stale if the world changes halfway. That’s the next chapter.</p>`,
        example: '<p>Visa application: Submit needs the photos and the fee; the fee needs the form. Sunglasses? Nothing needs them, so they aren’t part of this plan.</p>',
        scene: {
          nodes: [
            { id: 'glasses', label: 'Buy sunglasses', icon: '🕶️', color: 'grey', at: [-5, 1.7], w: 2.9 },
            { id: 'form', label: 'Fill the form', icon: '📝', color: 'white', at: [-5, -1.3], w: 2.9 },
            { id: 'photo', label: 'Get photos', icon: '📸', color: 'white', at: [-0.6, 1.7] },
            { id: 'fee', label: 'Pay the fee', icon: '💳', color: 'white', at: [-0.6, -1.3] },
            { id: 'submit', label: 'Submit application', icon: '🎯', color: 'gold', at: [4.2, 0.2], w: 3.2 },
          ],
          links: [{ from: 'form', to: 'fee' }, { from: 'fee', to: 'submit' }, { from: 'photo', to: 'submit' }],
          flow: [
            { pulse: 'submit', say: 'Goal: submit the visa application. Start here and look back.' },
            { from: 'submit', to: 'photo', token: '🔙', say: 'It needs the photos…' },
            { from: 'submit', to: 'fee', token: '🔙', say: '…and the fee, which needs the form.' },
            { from: 'fee', to: 'form', token: '🔙' },
            { mark: 'glasses', ok: false, say: 'Nothing needs sunglasses: not part of this plan.' },
            { mark: 'form', ok: true, say: 'Now run forwards: only ready tasks, never redoing one.' },
            { mark: 'photo', ok: true },
            { mark: 'fee', ok: true },
            { mark: 'submit', ok: true, say: 'Goal reached with no wasted moves.' },
          ],
        },
      },
    ],
    check: {
      q: 'A blog plan: Write draft (needs nothing), Get images (needs nothing), Edit draft (needs Write draft), Publish (needs Edit draft and Get images), Redesign the logo (needs nothing). Only Write draft is done. Which of these should run next?',
      options: [
        'Publish, because the draft is written',
        'Edit draft',
        'Redesign the logo, because it needs nothing',
        'Write draft again, to be safe',
      ],
      answer: 1,
      why: 'Edit draft’s only prerequisite is done and it leads to the goal. Publish still waits for editing and images, the logo doesn’t help the goal, and finished tasks are never redone.',
    },
  },

  reflection: {
    steps: [
      {
        title: 'Draft, critique, revise',
        text: `<p><b>Reflection</b> means the agent checks its own work before handing it over. It runs a small loop:</p>
          <ol>
            <li><b>Draft</b>: produce a first answer.</li>
            <li><b>Critique</b>: test it against <b>concrete criteria</b>, such as a unit test, a source document or a number you already know.</li>
            <li><b>Revise</b>: fix exactly what failed, then check again.</li>
          </ol>
          <p>Like a cook tasting the dal before serving: taste, add salt if it needs it, taste again, then serve. A good cook doesn’t keep adding salt forever.</p>`,
        terms: [
          ['Criteria', 'The checks a good answer must pass: tests, facts from a source, known totals.'],
          ['Stopping rule', 'When the loop ends: the checks pass, or the attempt limit is reached.'],
        ],
        scene: {
          nodes: [
            { id: 'task', label: 'Task', icon: '📥', color: 'white', at: [-5.6, 0.4] },
            { id: 'draft', label: 'Draft', icon: '✍️', color: 'gold', at: [-2, 0.4] },
            { id: 'check', label: 'Check', sub: 'against criteria', icon: '🔍', color: 'blue', at: [2, 0.4] },
            { id: 'revise', label: '🔧 Revise', sub: 'fix what failed', color: 'orange', at: [0, -2.8] },
            { id: 'done', label: 'Done', icon: '✅', color: 'green', at: [6, 0.4] },
          ],
          links: [
            { from: 'task', to: 'draft' },
            { from: 'draft', to: 'check' },
            { from: 'check', to: 'revise', label: 'fails' },
            { from: 'revise', to: 'draft', label: 'new draft' },
            { from: 'check', to: 'done', label: 'passes' },
          ],
          flow: [
            { from: 'task', to: 'draft', token: '📥', say: 'The agent writes a first draft.' },
            { from: 'draft', to: 'check', token: '📄', say: 'It checks the draft against concrete criteria.' },
            { from: 'check', to: 'revise', token: '❌', color: 'red', say: 'A check fails, so it fixes exactly that problem…' },
            { from: 'revise', to: 'draft', token: '🔧', say: '…producing a new draft.' },
            { from: 'draft', to: 'check', token: '📄', say: 'Check again.' },
            { from: 'check', to: 'done', token: '✅', color: 'green', say: 'All checks pass: <b>stop</b> and hand it over.' },
            { mark: 'done', ok: true },
          ],
        },
      },
      {
        title: 'Watch one: a bill-splitting function',
        text: `<p>Arun asks an agent for a function that splits a restaurant bill, tip included. He gives one check: <i>₹1,200 among 4 people with a 10% tip should be ₹330 each</i>.</p>
          <ul>
            <li><b>Draft 1</b> returns ₹300. The check fails.</li>
            <li><b>Critique:</b> “The tip is never added.” It names the cause, so the fix is obvious.</li>
            <li><b>Draft 2</b> adds the tip and returns ₹330. The check passes.</li>
            <li><b>Stop.</b> The agent hands it over instead of “polishing” working code.</li>
          </ul>
          <p>A weak critique would be “make it better”. It names no problem, so it can’t guide a fix.</p>`,
        scene: {
          nodes: [
            { id: 'agent', label: 'Agent', sub: 'draft 1', icon: '🤖', color: 'gold', at: [-4.6, 0.6] },
            { id: 'test', label: 'Check', sub: 'expects ₹330 each', icon: '🧪', color: 'blue', at: [0, 0.6] },
            { id: 'crit', label: '📝 Critique', sub: 'what failed?', color: 'orange', at: [0, -2.6] },
            { id: 'arun', label: 'Arun', icon: '🙋', color: 'white', at: [4.6, 0.6] },
          ],
          links: [
            { from: 'agent', to: 'test', two: true },
            { from: 'test', to: 'crit' },
            { from: 'crit', to: 'agent' },
            { from: 'test', to: 'arun' },
          ],
          flow: [
            { from: 'agent', to: 'test', token: '💵', say: 'Draft 1 runs the check: ₹300 per person.' },
            { set: 'test', sub: '✘ got ₹300', say: 'The check expects ₹330, so it fails.' },
            { from: 'test', to: 'crit', token: '🔍', say: 'The critique names the cause: “the tip is never added”.' },
            { from: 'crit', to: 'agent', token: '🔧', say: 'A specific critique points to a specific fix.' },
            { set: 'agent', sub: 'draft 2', say: 'Draft 2 adds the 10% tip.' },
            { from: 'agent', to: 'test', token: '💵' },
            { set: 'test', sub: '✔ got ₹330', say: 'Now the check passes.' },
            { from: 'test', to: 'arun', token: '📦', say: '<b>Stop</b> and hand it over. No “polishing” working code.' },
            { mark: 'arun', ok: true },
          ],
        },
      },
      {
        title: 'Good critiques, and when to stop',
        text: `<p>Reflection only helps when it follows a few rules:</p>
          <ul>
            <li><b>Ground it.</b> Compare with a test, a source or a known number, not a feeling.</li>
            <li><b>Fix the cause.</b> Don’t round a wrong total or explain a failure away; find out why it fails.</li>
            <li><b>Stop when the checks pass.</b> Extra “polishing” costs tokens and can break what already works.</li>
            <li><b>Cap the loop.</b> Allow, say, 3 attempts. If the same check still fails, stop and <b>escalate to a human</b>, showing the failing check.</li>
          </ul>`,
        scene: {
          nodes: [
            { id: 'draft', label: 'Draft', sub: 'attempt 1', icon: '✍️', color: 'gold', at: [-4.4, 0.6] },
            { id: 'check', label: 'Check', sub: 'same test', icon: '🔍', color: 'blue', at: [0, 0.6] },
            { id: 'human', label: 'Human', sub: 'sees failing check', icon: '🧑‍💼', color: 'purple', at: [4.4, 0.6] },
            { id: 'cap', label: 'limit: 3 attempts', shape: 'note', at: [0, -1.8], w: 3.4 },
          ],
          links: [{ from: 'draft', to: 'check', two: true }, { from: 'check', to: 'human' }],
          flow: [
            { from: 'draft', to: 'check', token: '📄', say: 'Attempt 1: the check fails.' },
            { from: 'check', to: 'draft', token: '❌', color: 'red' },
            { set: 'draft', sub: 'attempt 2' },
            { from: 'draft', to: 'check', token: '📄', say: 'Attempt 2: still failing.' },
            { from: 'check', to: 'draft', token: '❌', color: 'red' },
            { set: 'draft', sub: 'attempt 3', say: 'Attempt 3: the same check fails again.' },
            { from: 'draft', to: 'check', token: '📄' },
            { pulse: 'cap', say: 'The limit is reached. More tries would only burn tokens.' },
            { from: 'check', to: 'human', token: '🚩', say: '<b>Escalate</b> to a human, with the failing check attached.' },
            { mark: 'human', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'An agent wrote a function that adds 18% GST to a price. Before it ships, which critique is best?',
      options: [
        'Ask the model “Is this good?” and accept its yes',
        'Run it on ₹100 and check that the result is ₹118',
        'Polish the variable names five more times',
        'Ship it and wait for complaints',
      ],
      answer: 1,
      why: 'A concrete check against a known right answer turns critique into evidence. A vague “is this good?” usually gets a yes, whatever the code does.',
    },
  },

  replan: {
    steps: [
      {
        title: 'Plans meet reality',
        text: `<p>Even a good plan hits trouble: a sold-out ticket, a closed shop, a website that is down. When a step fails, an agent has three choices:</p>
          <ul>
            <li><b>Give up</b>: the goal is lost.</li>
            <li><b>Start over</b>: redo every step from scratch, wasting time and money, maybe even booking things twice.</li>
            <li><b>Replan</b>: keep everything that worked, swap in an alternative for the broken step, and carry on.</li>
          </ul>
          <p>A maps app does the third. When a road in Pune is closed for a procession, it reroutes from where you are. It doesn’t send you home to start again.</p>`,
        terms: [
          ['Replanning', 'Changing the plan mid-run after a step fails, while keeping finished work.'],
          ['Alternative', 'A different step that delivers the same thing as the failed one.'],
        ],
        scene: {
          nodes: [
            { id: 'fail', label: 'Step failed', icon: '💥', color: 'red', at: [-4.4, 0] },
            { id: 'quit', label: 'Give up', sub: 'goal lost', icon: '🏳️', color: 'grey', at: [2.4, 2.6] },
            { id: 'restart', label: 'Start over', sub: 'redo everything', icon: '🔁', color: 'orange', at: [2.4, 0] },
            { id: 'replan', label: 'Replan', sub: 'keep + swap', icon: '🧭', color: 'green', at: [2.4, -2.6] },
          ],
          links: [{ from: 'fail', to: 'quit' }, { from: 'fail', to: 'restart' }, { from: 'fail', to: 'replan' }],
          flow: [
            { pulse: 'fail', say: 'Halfway through the plan, a step fails.' },
            { from: 'fail', to: 'quit', token: '🏳️', say: 'Give up? The goal is lost.' },
            { mark: 'quit', ok: false },
            { from: 'fail', to: 'restart', token: '🔁', say: 'Start over? Finished work is redone and paid for twice.' },
            { mark: 'restart', ok: false },
            { from: 'fail', to: 'replan', token: '🧭', say: 'Replan: keep what worked, swap only the broken step.' },
            { mark: 'replan', ok: true },
          ],
        },
      },
      {
        title: 'What does a failure touch?',
        text: `<p>Before fixing anything, ask: <b>which steps depend on the one that failed?</b> An explicit plan, with its arrows, answers this at a glance.</p>
          <ul>
            <li><b>Finished steps</b> stay finished. Keep them.</li>
            <li><b>Steps that need the failed one</b> are blocked until it is replaced.</li>
            <li><b>Independent steps</b> are not affected at all, so keep running them.</li>
          </ul>
          <p>Meera plans a birthday party. The date is fixed. Then the cake order at Bakery A fails: it’s closed. Booking the hall doesn’t need the cake, so it goes ahead. Only “hold the party” is blocked.</p>`,
        scene: {
          nodes: [
            { id: 'date', label: 'Fix the date', icon: '📅', color: 'white', at: [-4.8, 0] },
            { id: 'cakeA', label: 'Cake: Bakery A', icon: '🎂', color: 'white', at: [-0.4, 2.4], w: 2.9 },
            { id: 'hall', label: 'Book the hall', icon: '🏛️', color: 'white', at: [-0.4, -2.4], w: 2.9 },
            { id: 'party', label: 'Hold the party', icon: '🎉', color: 'gold', at: [4.4, 0], w: 2.9 },
          ],
          links: [
            { from: 'date', to: 'cakeA' }, { from: 'date', to: 'hall' },
            { from: 'cakeA', to: 'party' }, { from: 'hall', to: 'party' },
          ],
          flow: [
            { mark: 'date', ok: true, say: 'The date is fixed. Finished steps stay finished.' },
            { from: 'date', to: 'cakeA', token: '🎂', say: 'Next, order the cake from Bakery A…' },
            { mark: 'cakeA', ok: false, say: '…it fails: the bakery is closed today.' },
            { pulse: 'party', say: 'The party needs the cake, so it is <b>blocked</b> for now.' },
            { from: 'date', to: 'hall', token: '🏛️', say: 'Booking the hall doesn’t need the cake: carry on.' },
            { mark: 'hall', ok: true },
            { pulse: ['cakeA', 'party'], say: 'Only the failed step and what depends on it need attention.' },
          ],
        },
      },
      {
        title: 'Watch one: swap, rewire, carry on',
        text: `<p>Now the replanning move, in three parts:</p>
          <ol>
            <li><b>Swap</b>: find an alternative that delivers the <i>same thing</i> the later steps need. Bakery B can make the cake.</li>
            <li><b>Rewire</b>: whatever needed Bakery A’s cake now needs Bakery B’s instead.</li>
            <li><b>Carry on</b>: Bakery B’s only prerequisite, the date, is already done, so it is ready at once. Nothing finished is redone.</li>
          </ol>
          <p>Total cost of the failure: one failed attempt and one replacement step. Everything else went exactly as planned.</p>`,
        scene: {
          nodes: [
            { id: 'date', label: 'Fix the date', icon: '📅', color: 'white', at: [-4.8, 0] },
            { id: 'cakeA', label: 'Cake: Bakery A', sub: 'failed: closed', icon: '🎂', color: 'red', at: [-0.4, 2.4], w: 2.9 },
            { id: 'cakeB', label: 'Cake: Bakery B', icon: '🍰', color: 'white', at: [-0.4, 0], w: 2.9, hidden: true },
            { id: 'hall', label: 'Book the hall', icon: '🏛️', color: 'white', at: [-0.4, -2.4], w: 2.9 },
            { id: 'party', label: 'Hold the party', icon: '🎉', color: 'gold', at: [4.4, 0], w: 2.9 },
          ],
          links: [
            { from: 'date', to: 'cakeA' }, { from: 'date', to: 'hall' },
            { from: 'cakeA', to: 'party' }, { from: 'hall', to: 'party' },
            { from: 'date', to: 'cakeB' }, { from: 'cakeB', to: 'party' },
          ],
          flow: [
            { mark: 'date', ok: true },
            { mark: 'hall', ok: true, say: 'So far: date fixed, hall booked, Bakery A failed.' },
            { hide: 'cakeA', say: '<b>Swap</b>: the failed step leaves the plan…' },
            { show: 'cakeB', say: '…and Bakery B, which delivers the same cake, takes its place.' },
            { from: 'date', to: 'cakeB', token: '✅', say: 'Its prerequisite, the date, is already done. No redoing.' },
            { mark: 'cakeB', ok: true, say: 'Bakery B confirms the order.' },
            { from: 'cakeB', to: 'party', token: '🎂', say: '<b>Rewire</b>: the party now needs Bakery B’s cake.' },
            { from: 'hall', to: 'party', token: '🏛️' },
            { mark: 'party', ok: true, say: 'Goal reached. Only one step changed.' },
          ],
        },
      },
      {
        title: 'Retry, swap or ask?',
        text: `<p>Not every failure needs the same response:</p>
          <ul>
            <li><b>Temporary</b> (a timeout, a busy server): retry once or twice, after a short wait.</li>
            <li><b>Permanent</b> (sold out, closed, not allowed): retrying the same step is pointless. Swap in an alternative.</li>
            <li><b>No good alternative</b>: stop and ask a human, explaining what failed and what is already done.</li>
          </ul>
          <p>Common mistakes: restarting the whole plan, redoing finished steps, and grabbing an “alternative” the goal never needed. A replacement must deliver what the later steps depend on.</p>`,
        scene: {
          nodes: [
            { id: 'fail', label: 'Step failed', icon: '💥', color: 'red', at: [-4.8, 0] },
            { id: 'retry', label: 'Retry once', sub: 'timeout, busy', icon: '🔄', color: 'teal', at: [0.4, 2.6] },
            { id: 'swap', label: 'Swap the step', sub: 'sold out, closed', icon: '🔀', color: 'green', at: [0.4, 0] },
            { id: 'ask', label: 'Ask a human', sub: 'no alternative', icon: '🙋', color: 'purple', at: [0.4, -2.6] },
            { id: 'goal', label: 'Carry on', icon: '🎯', color: 'gold', at: [5, 0] },
          ],
          links: [
            { from: 'fail', to: 'retry', label: 'temporary' },
            { from: 'fail', to: 'swap', label: 'permanent' },
            { from: 'fail', to: 'ask', label: 'no backup' },
            { from: 'retry', to: 'goal' },
            { from: 'swap', to: 'goal' },
          ],
          flow: [
            { from: 'fail', to: 'retry', token: '⏳', say: 'A timeout is temporary: retry once or twice.' },
            { from: 'retry', to: 'goal', token: '✅', say: 'Often the second try works.' },
            { from: 'fail', to: 'swap', token: '🚫', say: 'Sold out is permanent: retrying is pointless. Swap the step.' },
            { from: 'swap', to: 'goal', token: '✅', say: 'The alternative delivers the same thing, so the plan carries on.' },
            { from: 'fail', to: 'ask', token: '❓', say: 'No sensible alternative? Ask a human, saying what’s already done.' },
            { pulse: 'goal', say: 'Whatever happens: keep finished work, never start over.' },
          ],
        },
      },
    ],
    check: {
      q: 'An agent is organising a team talk. The slides are finished and the room is booked. Then the projector rental fails: the shop has none left. What should it do?',
      options: [
        'Start the whole plan again from the first step',
        'Keep the slides and the room, and rent a projector from another shop',
        'Keep retrying the same shop every minute',
        'Cancel the talk',
      ],
      answer: 1,
      why: 'Sold out is a permanent failure, so retrying won’t help. Keep the finished work and swap in an alternative that delivers the same thing: a projector.',
    },
  },
};
