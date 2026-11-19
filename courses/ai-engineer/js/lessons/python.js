// Lessons for 🏝️ Python Port. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'py-func': {
    steps: [
      {
        title: 'Python reads from the top down',
        text: `<p>Python runs a file <b>one line at a time, from the top</b>. Nothing jumps ahead.</p>
          <p>A <code>def</code> line does <b>not</b> run the function. It only <b>creates</b> it and gives it a name, like writing a recipe card. The body runs later, each time something <b>calls</b> the function by name.</p>
          <p>So a function must be defined <b>above</b> the line that calls it. Call it too early and Python stops with <code>NameError</code>.</p>`,
        terms: [
          ['def', 'Creates a function: a named block of code you can run later.'],
          ['Call', 'Running a function by writing its name with brackets: <code>greet("Asha")</code>.'],
          ['return', 'Hands a value back to whoever called the function.'],
        ],
        scene: {
          nodes: [
            { id: 'l1', label: 'def greet(name):', color: 'white', at: [-3.6, 1.9], w: 4.8 },
            { id: 'l2', label: 'return "Hi " + name', color: 'white', at: [-3, 0.5], w: 4.2 },
            { id: 'l3', label: 'print(greet("Asha"))', color: 'white', at: [-3.6, -1.6], w: 4.8 },
            { id: 'fn', label: 'greet', sub: 'a function', icon: '📦', color: 'gold', at: [3.4, 1.2], hidden: true },
            { id: 'out', label: 'Hi Asha', icon: '🖥️', color: 'green', at: [3.4, -1.6], hidden: true },
          ],
          flow: [
            { pulse: 'l1', say: 'Python starts at the top. <b>def</b> creates the function…' },
            { show: 'fn', say: '…and stores it under the name <b>greet</b>. Its body has not run yet.' },
            { pulse: 'l3', say: 'The next line runs: it <b>calls</b> greet with "Asha".' },
            { from: 'l3', to: 'fn', token: 'Asha', say: 'The call looks up greet and hands over the argument.' },
            { from: 'fn', to: 'l2', token: '▶', say: 'Only now does the body run, with name = "Asha".' },
            { from: 'l2', to: 'out', token: '💬', say: '<b>return</b> hands back "Hi Asha", and print shows it.' },
            { show: 'out' },
            { mark: 'out', ok: true },
          ],
        },
      },
      {
        title: 'Indentation is the grammar',
        text: `<p>Python uses <b>indentation</b> (four spaces) to show which lines belong together. The <b>colon</b> at the end of <code>def …:</code> opens a block, and every indented line after it is the function’s <b>body</b>.</p>
          <p>The first line that comes back to the left edge is <b>outside</b> the function again: it runs as soon as Python reaches it.</p>
          <p>A short text in triple quotes right under the <code>def</code> is a <b>docstring</b>: it describes what the function does, and editors show it as help.</p>`,
        code: 'def with_gst(price):\n    """Add 18% GST to a price."""\n    tax = price * 0.18\n    return price + tax\n\nprint(with_gst(200))   # 236.0',
        scene: {
          zones: [{ label: 'the body: indented', at: [-1.2, -0.7], w: 6.6, h: 3.7, color: 'mint' }],
          nodes: [
            { id: 'head', label: 'def with_gst(price):', color: 'gold', at: [-2.6, 2.4], w: 5 },
            { id: 'doc', label: '"""Add 18% GST to a price."""', color: 'white', at: [-1.2, 0.4], w: 5.6 },
            { id: 'tax', label: 'tax = price * 0.18', color: 'white', at: [-1.2, -0.7], w: 5.6 },
            { id: 'ret', label: 'return price + tax', color: 'white', at: [-1.2, -1.8], w: 5.6 },
            { id: 'call', label: 'print(with_gst(200))', color: 'teal', at: [-2.6, -3.6], w: 5 },
            { id: 'out', label: '236.0', icon: '🖥️', color: 'green', at: [4.6, -3.6], w: 2, hidden: true },
          ],
          flow: [
            { pulse: 'head', say: 'The colon opens a block…' },
            { pulse: ['doc', 'tax', 'ret'], say: '…and every indented line under it is the function’s body.' },
            { pulse: 'doc', say: 'The first line can be a <b>docstring</b>: a short description.' },
            { pulse: 'call', say: 'Back at the left edge: this line is outside the function.' },
            { from: 'call', to: 'head', token: '200', say: 'It calls the function, so the body runs now.' },
            { from: 'ret', to: 'out', token: '236.0', say: 'The return value comes back and gets printed.' },
            { show: 'out' },
          ],
        },
      },
      {
        title: 'List comprehensions: filter and transform in one line',
        text: `<p>A <b>list comprehension</b> builds a new list from an old one:</p>
          <p><code>[expression for item in items if condition]</code></p>
          <p>Read it from the middle: take each <i>item</i> from <i>items</i>, keep it only <b>if</b> the condition is true, and put the <b>expression</b> of it in the new list.</p>`,
        example: '<p><code>words = ["ai", "data", "gpu", "model"]</code><br><code>[w.upper() for w in words if len(w) > 3]</code> gives <code>["DATA", "MODEL"]</code>. The short words are dropped by the <code>if</code>; the long ones are shouted by <code>w.upper()</code>.</p>',
        scene: {
          nodes: [
            { id: 'a', label: '"ai"', color: 'white', at: [-5.6, 2.4], w: 2 },
            { id: 'b', label: '"data"', color: 'white', at: [-5.6, 0.8], w: 2 },
            { id: 'c', label: '"gpu"', color: 'white', at: [-5.6, -0.8], w: 2 },
            { id: 'd', label: '"model"', color: 'white', at: [-5.6, -2.4], w: 2 },
            { id: 'if', label: 'if len(w) > 3', icon: '🚦', color: 'gold', at: [-1.4, 0], w: 3 },
            { id: 'up', label: 'w.upper()', icon: '✨', color: 'teal', at: [2.4, 0], w: 2.6 },
            { id: 'o1', label: '"DATA"', color: 'green', at: [5.8, 0.8], w: 2.2, hidden: true },
            { id: 'o2', label: '"MODEL"', color: 'green', at: [5.8, -0.8], w: 2.2, hidden: true },
          ],
          links: [{ from: 'if', to: 'up' }],
          flow: [
            { from: 'a', to: 'if', token: 'ai', say: 'Each word goes through the <b>if</b> first.' },
            { mark: 'a', ok: false, say: '"ai" is too short: it is dropped.' },
            { from: 'b', to: 'if', token: 'data' },
            { from: 'if', to: 'up', token: 'data', say: '"data" passes, so the expression transforms it…' },
            { show: 'o1', say: '…and the result joins the new list.' },
            { from: 'c', to: 'if', token: 'gpu' },
            { mark: 'c', ok: false },
            { from: 'd', to: 'if', token: 'model' },
            { from: 'if', to: 'up', token: 'model' },
            { show: 'o2', say: 'One line: filter with if, transform with the expression.' },
          ],
        },
      },
    ],
    check: {
      q: 'A script calls <code>report()</code> on line 1, and <code>def report():</code> is on line 5. What happens when you run it?',
      options: [
        'It works: Python finds the function anywhere in the file',
        'NameError: when line 1 runs, report has not been created yet',
        'It runs the def first, because definitions always go first',
      ],
      answer: 1,
      why: 'Python runs top to bottom. A function exists only once its def line has run, so define it above the first call.',
    },
  },

  'py-bigo': {
    steps: [
      {
        title: 'Big-O counts how the work grows',
        text: `<p>Big-O doesn’t measure seconds. It describes how the <b>number of steps grows</b> as the input size <b>n</b> grows, ignoring constants and small extras.</p>
          <p>Picture a party with <i>n</i> guests. Greeting each guest at the door takes <i>n</i> greetings: <b>O(n)</b>. If every guest shakes hands with every other guest, that is <i>n(n − 1)/2</i> handshakes: <b>O(n²)</b>.</p>
          <p>With 10 guests that is 10 greetings but 45 handshakes. With 1,000 guests, 1,000 greetings but almost 500,000 handshakes.</p>`,
        terms: [
          ['n', 'The size of the input: guests, list items, characters…'],
          ['O(n)', 'Twice the input, about twice the work.'],
          ['O(n²)', 'Twice the input, about four times the work.'],
        ],
        scene: {
          plot: {
            x: [0, 10], y: [0, 45], w: 9, h: 5.6, grid: 0,
            xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 15, 30, 45], xLabel: 'guests n', yLabel: 'steps',
            items: [
              { id: 'door', curve: (n) => n, color: 'teal', label: 'greetings: n', hidden: true },
              { id: 'shake', curve: (n) => (n * (n - 1)) / 2, color: 'red', label: 'handshakes: n(n−1)/2', off: [-1.4, 0], hidden: true },
              { id: 'p', point: [4, 4], color: 'teal', hidden: true, label: '4 greetings', off: [0.9, -0.85] },
              { id: 'q', point: [4, 6], color: 'red', hidden: true, label: '6 handshakes', off: [-1.3, 0] },
            ],
          },
          flow: [
            { show: 'door', say: 'Greeting each guest: one step per guest, a straight line.' },
            { show: 'shake', say: 'Everyone shaking hands with everyone: a curve that bends upward.' },
            { show: ['p', 'q'], say: 'At 4 guests the two are close: 4 versus 6.' },
            { move: 'p', to: [8, 8], say: 'At 8 guests: 8 greetings…' },
            { set: 'p', sub: '8 greetings' },
            { move: 'q', to: [8, 28] },
            { set: 'q', sub: '28 handshakes', say: '…but 28 handshakes. The gap keeps widening as n grows.' },
          ],
        },
      },
      {
        title: 'The common growth rates',
        text: `<p>Most code you meet falls into a handful of growth rates. From slowest-growing to fastest:</p>
          <ul>
            <li><b>O(1)</b>: the same work at any size, like reading the first page of a book.</li>
            <li><b>O(log n)</b>: halve the problem each step, like finding a name in a printed phone book.</li>
            <li><b>O(n)</b>: touch every item once, like counting votes.</li>
            <li><b>O(n log n)</b>: the cost of a good sort, like sorting a deck of cards with merge sort.</li>
            <li><b>O(n²)</b>: every pair, like the handshakes.</li>
            <li><b>O(2ⁿ)</b>: every combination, like trying every set of pizza toppings.</li>
          </ul>`,
        scene: {
          plot: {
            x: [1, 12], y: [0, 30], w: 9.5, h: 5.8, grid: 0,
            xTicks: [1, 4, 8, 12], yTicks: [0, 10, 20, 30], xLabel: 'input size n', yLabel: 'steps',
            items: [
              { id: 'one', curve: () => 1, color: 'green', label: 'O(1)', off: [0.5, -0.1], hidden: true },
              { id: 'log', curve: (n) => Math.log2(n), color: 'teal', label: 'O(log n)', off: [0.2, 0.05], hidden: true },
              { id: 'lin', curve: (n) => n, color: 'blue', label: 'O(n)', hidden: true },
              { id: 'nlog', curve: (n) => n * Math.log2(n), color: 'gold', label: 'O(n log n)', hidden: true },
              { id: 'sq', curve: (n) => n * n, color: 'orange', label: 'O(n²)', off: [0.5, 0], hidden: true },
              { id: 'exp', curve: (n) => 2 ** n, color: 'red', label: 'O(2ⁿ)', off: [-0.5, 0], hidden: true },
            ],
          },
          flow: [
            { show: 'one', say: '<b>O(1)</b>: flat. The size of the input doesn’t matter.' },
            { show: 'log', say: '<b>O(log n)</b>: halving each step, so it barely rises.' },
            { show: 'lin', say: '<b>O(n)</b>: a straight line, one step per item.' },
            { show: 'nlog', say: '<b>O(n log n)</b>: a little steeper than a line. Good sorting lives here.' },
            { show: 'sq', say: '<b>O(n²)</b>: every pair. It leaves the chart before n reaches 6.' },
            { show: 'exp', say: '<b>O(2ⁿ)</b>: every combination. Doubles with each extra item.' },
          ],
        },
      },
      {
        title: 'The right data structure is the big win',
        text: `<p>In Python, <code>x in my_list</code> checks the items <b>one by one</b>: O(n). A <code>set</code> or <code>dict</code> uses a <b>hash</b> to jump straight to the right slot: O(1) on average.</p>
          <p>Building the set costs one pass, O(n), but you only pay it once. After that every lookup is instant, however big the data gets.</p>`,
        example: '<p>Checking 10,000 new sign-ups against 1,000,000 existing usernames: with a list that is up to 10 billion comparisons. With a set built once, it is about 1 million steps to build plus 10,000 lookups.</p>',
        code: 'taken = set(existing)     # one pass: O(n)\nfor name in new_signups:\n    if name in taken:     # O(1) on average\n        print("taken:", name)',
        scene: {
          nodes: [
            { id: 'q', label: '"neha"?', icon: '🔍', color: 'gold', at: [-5.4, 0], w: 2.2 },
            { id: 'l1', label: '"arun"', color: 'white', at: [-1.9, 2.4], w: 2 },
            { id: 'l2', label: '"bo"', color: 'white', at: [0.3, 2.4], w: 2 },
            { id: 'l3', label: '"chen"', color: 'white', at: [2.5, 2.4], w: 2 },
            { id: 'l4', label: '"neha"', color: 'white', at: [4.7, 2.4], w: 2 },
            { id: 'hash', label: 'hash("neha")', sub: '→ slot 3', color: 'teal', at: [-0.8, -1.6], w: 3 },
            { id: 's3', label: 'slot 3: "neha"', color: 'green', at: [4, -1.6], w: 3 },
          ],
          zones: [
            { label: 'list: check one by one', at: [1.4, 2.4], w: 9, h: 1.7, color: 'orange' },
            { label: 'set: jump to the slot', at: [1.6, -1.6], w: 8.8, h: 2.3, color: 'mint' },
          ],
          flow: [
            { from: 'q', to: 'l1', token: '?', say: 'A list checks item after item…' },
            { from: 'l1', to: 'l2', token: '?' },
            { from: 'l2', to: 'l3', token: '?' },
            { from: 'l3', to: 'l4', token: '?', say: '…n checks in the worst case: O(n).' },
            { mark: 'l4', ok: true },
            { from: 'q', to: 'hash', token: '#', say: 'A set hashes the value to find its slot…' },
            { from: 'hash', to: 's3', token: '✓', say: '…and looks in one place only: O(1).' },
            { mark: 's3', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'You must check whether each of 10,000 order IDs appears in a list of 1,000,000 past orders. What is the best first change?',
      options: [
        'Build a set of the past orders once, then look each ID up in it',
        'Sort the 10,000 new IDs before checking them',
        'Run the same list checks on a faster computer',
      ],
      answer: 0,
      why: 'Each list check can scan a million items, so the job is up to 10¹⁰ steps. A set costs one pass to build, then each lookup is O(1) on average.',
    },
  },

  'py-api': {
    steps: [
      {
        title: 'An API is a function behind a URL',
        text: `<p>Every LLM app you use talks to a <b>backend API</b>. A client sends an <b>HTTP request</b>: a method (<code>GET</code> to read, <code>POST</code> to send data), a path such as <code>/translate</code>, and often a <b>JSON body</b>.</p>
          <p>The server finds the Python function registered for that method and path, runs it, and sends its return value back as <b>JSON</b>.</p>
          <p><b>FastAPI</b> is a popular Python library for exactly this.</p>`,
        terms: [
          ['Endpoint', 'One method + path pair, e.g. <code>POST /translate</code>, handled by one function.'],
          ['JSON', 'Text that looks like a Python dict: <code>{"text": "namaste"}</code>.'],
        ],
        scene: {
          nodes: [
            { id: 'client', label: 'Client', sub: 'app or curl', icon: '📱', color: 'white', at: [-5.6, 0] },
            { id: 'router', label: 'Router', sub: 'POST /translate', icon: '🧭', color: 'gold', at: [-1, 0], w: 2.9 },
            { id: 'fn', label: 'translate()', sub: 'your function', icon: '🐍', color: 'green', at: [3.8, 1.5], w: 2.8 },
            { id: 'other', label: 'health()', sub: 'GET /health', icon: '🩺', color: 'grey', at: [3.8, -1.6], w: 2.8 },
          ],
          links: [
            { from: 'client', to: 'router', two: true },
            { from: 'router', to: 'fn', two: true },
            { from: 'router', to: 'other', dashed: true },
          ],
          flow: [
            { from: 'client', to: 'router', token: '📨', say: 'A request arrives: POST /translate with a JSON body.' },
            { pulse: 'router', say: 'The router matches the method and path…' },
            { from: 'router', to: 'fn', token: '{…}', say: '…and calls the function registered for them.' },
            { from: 'fn', to: 'router', token: '✅', say: 'The function returns a dict.' },
            { from: 'router', to: 'client', token: '{…}', say: 'FastAPI sends it back as JSON.' },
          ],
        },
      },
      {
        title: 'A typed model checks the request',
        text: `<p>You describe the JSON you expect as a <b>Pydantic model</b>: a class whose fields have <b>type hints</b>.</p>
          <p>FastAPI reads those hints and checks every request <b>before</b> your function runs. A missing field or a wrong type gets an automatic <b>422</b> error, so your code only ever sees clean data.</p>`,
        code: 'import pydantic\n\nclass Order(pydantic.BaseModel):\n    item: str\n    qty: int\n\n# {"item": "tea", "qty": 2}      → accepted\n# {"item": "tea", "qty": "lots"} → 422: qty must be an integer',
        scene: {
          nodes: [
            { id: 'good', label: '{"item": "tea", "qty": 2}', color: 'white', at: [-4.6, 1.6], w: 4.8 },
            { id: 'bad', label: '{"item": "tea", "qty": "lots"}', color: 'white', at: [-4.6, -1.6], w: 4.8 },
            { id: 'model', label: 'Order', sub: 'item: str · qty: int', icon: '🛂', color: 'gold', at: [0.9, 0], w: 3.2 },
            { id: 'fn', label: 'your function', icon: '🐍', color: 'green', at: [5.4, 1.6] },
            { id: 'err', label: '422 error', sub: 'qty: not an int', icon: '🚫', color: 'red', at: [5.4, -1.6] },
          ],
          flow: [
            { from: 'good', to: 'model', token: '📨', say: 'Each request is checked against the model first.' },
            { from: 'model', to: 'fn', token: '✅', say: 'Right fields, right types: your function runs.' },
            { from: 'bad', to: 'model', token: '📨', say: 'This one sends "lots" where an integer belongs…' },
            { from: 'model', to: 'err', token: '✘', color: 'red', say: '…so FastAPI answers 422 and your function never runs.' },
            { mark: 'err', ok: false },
          ],
        },
      },
      {
        title: 'Build the file in dependency order',
        text: `<p>Python runs the file top to bottom, so each line needs what it uses to exist already:</p>
          <ol>
            <li><b>Imports</b> first: nothing works without them.</li>
            <li>Create the <b>app</b> object.</li>
            <li>Define the <b>request model</b> before any endpoint mentions it.</li>
            <li>Then each endpoint: a <b>decorator</b> such as <code>@api.post("/add")</code> sits directly above the <code>def</code> it registers.</li>
          </ol>`,
        code: 'import fastapi\nimport pydantic\n\napi = fastapi.FastAPI()\n\nclass Pair(pydantic.BaseModel):\n    a: float\n    b: float\n\n@api.post("/add")\nasync def add(p: Pair):\n    return {"sum": p.a + p.b}',
        scene: {
          layout: 'column',
          nodes: [
            { id: 'imp', label: '1 · imports', sub: 'fastapi, pydantic', icon: '📦', color: 'teal', w: 3.6, hidden: true },
            { id: 'app', label: '2 · the app object', sub: 'api = fastapi.FastAPI()', color: 'blue', w: 4.6, hidden: true },
            { id: 'mod', label: '3 · request model', sub: 'class Pair(…)', color: 'gold', w: 3.6, hidden: true },
            { id: 'dec', label: '4 · decorator + def', sub: '@api.post above async def add', color: 'green', w: 5, hidden: true },
          ],
          links: [{ from: 'imp', to: 'app' }, { from: 'app', to: 'mod' }, { from: 'mod', to: 'dec' }],
          flow: [
            { show: 'imp', say: 'Imports first: every later line depends on them.' },
            { show: 'app', say: 'The app object must exist before a decorator can use it.' },
            { show: 'mod', say: 'The model must exist before an endpoint names it in a type hint.' },
            { show: 'dec', say: 'Finally the endpoint: decorator directly above its function.' },
            { pulse: 'dec', say: 'The decorator registers the function below it as POST /add.' },
          ],
        },
      },
      {
        title: 'async endpoints keep the server busy',
        text: `<p>An LLM backend spends most of its time <b>waiting</b>: for a model API, a database or a vector store. With <code>async def</code>, the endpoint can <code>await</code> that slow call, and while it waits the server serves <b>other requests</b> instead of standing idle.</p>
          <p>Whatever the function returns (a dict, a list, a Pydantic model) is turned into JSON for you.</p>`,
        example: '<p><code>reply = await llm_client.generate(p.text)</code> might take 2 seconds. With async, one server process can have dozens of these calls waiting at the same time.</p>',
        scene: {
          nodes: [
            { id: 'r1', label: 'request A', icon: '📨', color: 'white', at: [-5.4, 1.8] },
            { id: 'r2', label: 'request B', icon: '📨', color: 'white', at: [-5.4, -1.8] },
            { id: 'srv', label: 'server', sub: 'event loop', icon: '🔁', color: 'gold', at: [-0.6, 0] },
            { id: 'llm', label: 'LLM API', sub: 'slow: ~2 s', icon: '🧠', color: 'teal', at: [4.6, 0] },
          ],
          links: [{ from: 'r1', to: 'srv' }, { from: 'r2', to: 'srv' }, { from: 'srv', to: 'llm', two: true }],
          flow: [
            { from: 'r1', to: 'srv', token: 'A', say: 'Request A arrives and calls the slow LLM API.' },
            { from: 'srv', to: 'llm', token: 'A', say: '<b>await</b>: A waits, but the server is free again.' },
            { from: 'r2', to: 'srv', token: 'B', say: 'So request B is handled during the wait…' },
            { from: 'srv', to: 'llm', token: 'B' },
            { from: 'llm', to: 'srv', token: 'A✓', say: '…and each answer is picked up when it is ready.' },
            { from: 'llm', to: 'srv', token: 'B✓' },
            { from: 'srv', to: 'r1', token: '{…}', say: 'Return values go back to their clients as JSON.' },
            { from: 'srv', to: 'r2', token: '{…}' },
          ],
        },
      },
    ],
    check: {
      q: 'In a FastAPI file, where does a decorator like <code>@api.get("/status")</code> go?',
      options: [
        'Directly above the def of the function it registers',
        'At the very top of the file, before the imports',
        'At the end of the file, after every function',
      ],
      answer: 0,
      why: 'A decorator applies to the function defined right below it. It also uses the api object, so it must come after the app is created.',
    },
  },
};
