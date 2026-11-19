// Lessons for 🔌 Part 4 · MCP Harbour, read before each challenge (scene format: shared/lesson.js).
export default {
  'why-mcp': {
    steps: [
      {
        title: 'The M × N tangle',
        text: `<p>An agent is only useful if it can reach real tools and data: calendars, email, databases, ticket systems.</p>
          <p>Before a shared standard, every AI app built its <b>own custom connector</b> for every tool. Two apps and three tools meant six connectors, each written, tested and fixed separately. A new tool meant one more connector <i>for every app</i>.</p>
          <p>Engineers call this the <b>M × N problem</b>: M apps times N tools. Remember when every phone brand had its own charger? Same mess.</p>`,
        terms: [
          ['Connector', 'Code that lets one app use one tool, e.g. read your calendar.'],
          ['M × N', 'M apps times N tools: how many custom connectors you need.'],
        ],
        scene: {
          nodes: [
            { id: 'appA', label: 'Travel bot', icon: '🧳', color: 'blue', at: [-4.4, 1.3] },
            { id: 'appB', label: 'HR assistant', icon: '🧑‍💼', color: 'blue', at: [-4.4, -1.5] },
            { id: 'tCal', label: 'Calendar', icon: '📅', color: 'orange', at: [4.4, 3] },
            { id: 'tMail', label: 'Email', icon: '✉️', color: 'orange', at: [4.4, 0.6] },
            { id: 'tCrm', label: 'CRM', icon: '📇', color: 'orange', at: [4.4, -1.8] },
            { id: 'tNew', label: 'Payroll', icon: '💰', color: 'orange', at: [4.4, -4.2], hidden: true },
          ],
          links: [
            { from: 'appA', to: 'tCal', two: true }, { from: 'appA', to: 'tMail', two: true },
            { from: 'appA', to: 'tCrm', two: true }, { from: 'appB', to: 'tCal', two: true },
            { from: 'appB', to: 'tMail', two: true }, { from: 'appB', to: 'tCrm', two: true },
            { from: 'appA', to: 'tNew', two: true }, { from: 'appB', to: 'tNew', two: true },
          ],
          flow: [
            { from: 'appA', to: 'tCal', token: '🔌', say: 'Without a standard, each app needs its own connector to each tool.' },
            { from: 'appA', to: 'tMail', token: '🔌' },
            { from: 'appA', to: 'tCrm', token: '🔌' },
            { from: 'appB', to: 'tCal', token: '🔌', say: 'The second app can’t reuse any of them: three more connectors.' },
            { from: 'appB', to: 'tMail', token: '🔌' },
            { from: 'appB', to: 'tCrm', token: '🔌', say: '2 apps × 3 tools = <b>6 connectors</b> to build and maintain.' },
            { show: 'tNew', say: 'Add one more tool…' },
            { pulse: ['appA', 'appB'], say: '…and <b>every</b> app needs another connector. The tangle keeps growing.' },
          ],
        },
      },
      {
        title: 'One plug on each side',
        text: `<p><b>MCP</b>, the Model Context Protocol, is an open standard for connecting AI apps to tools and data. Think of USB-C: one kind of port, and any cable fits any device.</p>
          <p>Each AI app builds the <b>client</b> side of MCP once. Each tool is wrapped once as an <b>MCP server</b>. Now any MCP app can use any MCP server, with no custom code for that pair.</p>
          <p>Better still, a server written once, by you or by the tool’s makers, works in every MCP app.</p>`,
        example: '<p>UPI works the same way: any UPI app can pay any shop’s UPI QR code, because both follow one standard. No bank builds a separate link to each shop.</p>',
        scene: {
          nodes: [
            { id: 'appA', label: 'Travel bot', sub: 'MCP client', icon: '🧳', color: 'blue', at: [-4.6, 1.3] },
            { id: 'appB', label: 'HR assistant', sub: 'MCP client', icon: '🧑‍💼', color: 'blue', at: [-4.6, -1.5] },
            { id: 'mcp', label: 'MCP', shape: 'ball', icon: '🔌', color: 'green', at: [0, -0.1], w: 1.8, h: 1.4 },
            { id: 'tCal', label: 'Calendar', sub: 'MCP server', icon: '📅', color: 'orange', at: [4.6, 3] },
            { id: 'tMail', label: 'Email', sub: 'MCP server', icon: '✉️', color: 'orange', at: [4.6, 0.6] },
            { id: 'tCrm', label: 'CRM', sub: 'MCP server', icon: '📇', color: 'orange', at: [4.6, -1.8] },
            { id: 'tNew', label: 'Payroll', sub: 'MCP server', icon: '💰', color: 'orange', at: [4.6, -4.2], hidden: true },
          ],
          links: [
            { from: 'appA', to: 'mcp', two: true }, { from: 'appB', to: 'mcp', two: true },
            { from: 'mcp', to: 'tCal', two: true }, { from: 'mcp', to: 'tMail', two: true },
            { from: 'mcp', to: 'tCrm', two: true }, { from: 'mcp', to: 'tNew', two: true },
          ],
          flow: [
            { pulse: ['appA', 'appB'], say: 'Each app learns to speak MCP once: its <b>client</b> side.' },
            { pulse: ['tCal', 'tMail', 'tCrm'], say: 'Each tool is wrapped once as an <b>MCP server</b>.' },
            { from: 'appA', to: 'mcp', token: '💬', say: 'Now any client can talk to any server…' },
            { from: 'mcp', to: 'tCrm', token: '💬' },
            { from: 'appB', to: 'mcp', token: '💬' },
            { from: 'mcp', to: 'tCal', token: '💬', say: '…because both sides follow the same rules.' },
            { pulse: 'mcp', say: 'The middle is a shared standard, not a box you install.' },
            { show: 'tNew', say: 'A new tool needs just <b>one</b> new server…' },
            { from: 'mcp', to: 'tNew', token: '✅', say: '…and every app can use it straight away.' },
          ],
        },
      },
      {
        title: 'Watch one: count the pieces',
        text: `<p>A company has <b>4 AI apps</b> and <b>6 tools</b>. With custom connectors, every pair needs its own: 4 × 6 = <b>24</b>. With MCP, each app adds client support once and each tool gets one server: 4 + 6 = <b>10</b>.</p>
          <ul>
            <li>A custom connector joins <b>one app to one tool</b>, and nothing else.</li>
            <li>An MCP part is shared: one server serves <b>every</b> MCP app.</li>
            <li>For one app and one tool, a direct connector is fine. Once several apps share several tools, MCP wins.</li>
          </ul>
          <p>Mixing wastes work: a custom connector built first adds nothing once both sides speak MCP.</p>`,
        scene: {
          nodes: [
            { id: 'apps', label: '4 apps', icon: '📱', color: 'blue', at: [-4.6, 1.6] },
            { id: 'tools', label: '6 tools', icon: '🧰', color: 'orange', at: [-4.6, -1.6] },
            { id: 'custom', label: 'Custom connectors', sub: '4 × 6 = 24', icon: '🍝', color: 'red', at: [2.4, 1.6], w: 3.6 },
            { id: 'mcp', label: 'With MCP', sub: '4 + 6 = 10', icon: '🔌', color: 'green', at: [2.4, -1.6], w: 3.6 },
          ],
          links: [
            { from: 'apps', to: 'custom' }, { from: 'tools', to: 'custom' },
            { from: 'apps', to: 'mcp' }, { from: 'tools', to: 'mcp' },
          ],
          flow: [
            { from: 'apps', to: 'custom', token: '✖️', say: 'Custom connectors: one per pair, so you <b>multiply</b>: 4 × 6 = 24.' },
            { from: 'tools', to: 'custom', token: '✖️' },
            { from: 'apps', to: 'mcp', token: '➕', say: 'With MCP you <b>add</b>: 4 app clients + 6 tool servers = 10.' },
            { from: 'tools', to: 'mcp', token: '➕' },
            { set: 'custom', sub: '+4 per new tool', say: 'A seventh tool costs 4 more custom connectors…' },
            { set: 'mcp', sub: '+1 per new tool', say: '…but only one more MCP server.' },
            { mark: 'mcp', ok: true, say: 'The more apps and tools, the bigger the saving.' },
          ],
        },
      },
    ],
    check: {
      q: 'Six AI apps in your company already speak MCP. You add a new expense-tracking tool. What is the least work that lets all six apps use it?',
      options: [
        'Six custom connectors, one per app',
        'One MCP server for the expense tool',
        'Rebuild the MCP support inside each of the six apps',
        'Nothing at all: MCP finds every tool by itself',
      ],
      answer: 1,
      why: 'The apps already have their client side. One server for the new tool and every MCP app can use it: you add, you don’t multiply.',
    },
  },

  'mcp-roles': {
    steps: [
      {
        title: 'Three roles: host, client, server',
        text: `<p>MCP has three roles:</p>
          <ul>
            <li><b>Host</b>: the AI app you use, such as Claude Desktop or a code editor. It holds the model and stays in charge.</li>
            <li><b>MCP client</b>: a connector inside the host. The host makes <b>one client per server</b>, and each keeps its own connection.</li>
            <li><b>MCP server</b>: a program that offers tools and data, such as a calendar or a file store.</li>
          </ul>
          <p>Picture a hotel front desk (the host) with a separate phone line (a client) to each outside service (a server): taxis, laundry, the restaurant. Guests never ring the taxi firm themselves.</p>`,
        scene: {
          zones: [{ label: 'Host app', at: [-0.5, -0.2], w: 6.6, h: 6, color: 'gold' }],
          nodes: [
            { id: 'user', label: 'You', icon: '🙋', color: 'white', at: [-6, -0.2] },
            { id: 'model', label: 'Model', sub: 'the brain', icon: '🧠', color: 'gold', at: [-2, -0.2] },
            { id: 'c1', label: 'Client 1', sub: 'line to calendar', icon: '📞', color: 'teal', at: [1.4, 1.3] },
            { id: 'c2', label: 'Client 2', sub: 'line to files', icon: '📞', color: 'teal', at: [1.4, -1.7] },
            { id: 's1', label: 'Calendar', sub: 'MCP server', icon: '📅', color: 'orange', at: [5.6, 1.3] },
            { id: 's2', label: 'Files', sub: 'MCP server', icon: '🗂️', color: 'orange', at: [5.6, -1.7] },
          ],
          links: [
            { from: 'user', to: 'model', two: true },
            { from: 'model', to: 'c1', two: true }, { from: 'model', to: 'c2', two: true },
            { from: 'c1', to: 's1', two: true }, { from: 'c2', to: 's2', two: true },
          ],
          flow: [
            { from: 'user', to: 'model', token: '💬', say: 'You talk to the <b>host</b>: the AI app and its model.' },
            { pulse: ['c1', 'c2'], say: 'Inside the host: <b>one client per server</b>, each with its own connection.' },
            { from: 'c1', to: 's1', token: '🤝', say: 'Each client connects to exactly one <b>server</b>.' },
            { from: 'c2', to: 's2', token: '🤝' },
            { from: 'model', to: 'c1', token: '📅', say: 'When the model needs the calendar, it goes through client 1…' },
            { from: 'c1', to: 's1', token: '📅' },
            { from: 's1', to: 'c1', token: '📬', say: '…and the answer comes back the same way.' },
            { from: 'c1', to: 'model', token: '📬' },
            { pulse: 'model', say: 'The model never touches a server directly.' },
          ],
        },
      },
      {
        title: 'Watch one: a full tool call',
        text: `<p>Priya asks her host app: <i>“Do I have any meetings tomorrow?”</i> A calendar server is connected. The messages go in this order:</p>
          <ol>
            <li>Priya’s question reaches the host.</li>
            <li>Client → server: <code>tools/list</code> (“what can you do?”).</li>
            <li>Server → client: its tools, <code>list_events</code> and <code>create_event</code>, each with a description and inputs.</li>
            <li>The model chooses <code>list_events</code> for tomorrow’s date.</li>
            <li>Client → server: <code>tools/call</code> for <code>list_events</code>.</li>
            <li>Server → client: two meetings.</li>
            <li>The model answers Priya.</li>
          </ol>`,
        scene: {
          zones: [{ label: 'Host app', at: [0, -0.2], w: 7.4, h: 3.4, color: 'gold' }],
          nodes: [
            { id: 'user', label: 'Priya', icon: '👩', color: 'white', at: [-5.4, -0.2] },
            { id: 'model', label: 'Model', sub: 'in the host', icon: '🧠', color: 'gold', at: [-1.7, -0.2] },
            { id: 'client', label: 'MCP client', sub: 'in the host', icon: '📞', color: 'teal', at: [1.7, -0.2] },
            { id: 'server', label: 'Calendar', sub: 'MCP server', icon: '📅', color: 'orange', at: [5.4, -0.2] },
          ],
          links: [
            { from: 'user', to: 'model', two: true },
            { from: 'model', to: 'client', two: true },
            { from: 'client', to: 'server', two: true },
          ],
          flow: [
            { from: 'user', to: 'model', token: '❓', say: '1. Priya asks: “Any meetings tomorrow?”' },
            { from: 'client', to: 'server', token: '📋', say: '2. Client → server: <b>tools/list</b>. What can you do?' },
            { from: 'server', to: 'client', token: '🧰', say: '3. Server → client: list_events and create_event, with descriptions.' },
            { from: 'client', to: 'model', token: '🧰' },
            { set: 'model', sub: 'picks list_events', say: '4. The <b>model chooses</b> list_events for tomorrow.' },
            { from: 'model', to: 'client', token: '🎯' },
            { from: 'client', to: 'server', token: '📞', say: '5. Client → server: <b>tools/call</b> list_events.' },
            { from: 'server', to: 'client', token: '📅', say: '6. Server → client: two meetings, 10:00 and 15:30.' },
            { from: 'client', to: 'model', token: '📅' },
            { from: 'model', to: 'user', token: '💬', say: '7. The model answers Priya with both meetings.' },
          ],
        },
      },
      {
        title: 'Who does what',
        text: `<p>Three rules keep the order straight:</p>
          <ul>
            <li><b>Discover before you call.</b> The model can only pick tools the server has listed.</li>
            <li><b>The model chooses; the client calls.</b> The model never connects to a server. The host can even ask you “Allow this tool?” before the call goes out.</li>
            <li><b>Answer last.</b> The model must read the result before it replies.</li>
          </ul>
          <p>Under the hood, each connection starts with an <code>initialize</code> handshake, and every message is <b>JSON-RPC 2.0</b>: a request has an <code>id</code>, a <code>method</code> such as <code>tools/call</code>, and <code>params</code>. The reply carries the same <code>id</code>.</p>`,
        terms: [
          ['initialize', 'The first exchange on a connection: client and server agree on a version and on what each supports.'],
          ['JSON-RPC 2.0', 'The message format MCP uses: requests with an id and a method, replies with the same id.'],
        ],
        scene: {
          zones: [{ label: 'Host app', at: [-1.6, -1], w: 7.6, h: 3, color: 'gold' }],
          nodes: [
            { id: 'user', label: 'You', sub: 'approve?', icon: '🙋', color: 'white', at: [-3.6, 2.4] },
            { id: 'model', label: '🧠 Model', color: 'gold', at: [-3.6, -1] },
            { id: 'client', label: 'MCP client', icon: '📞', color: 'teal', at: [0.4, -1] },
            { id: 'server', label: 'Files', sub: 'MCP server', icon: '🗂️', color: 'orange', at: [5, -1] },
          ],
          links: [
            { from: 'user', to: 'model', two: true },
            { from: 'model', to: 'client', two: true },
            { from: 'client', to: 'server', two: true },
          ],
          flow: [
            { from: 'model', to: 'server', token: '🚫', color: 'red', say: 'The model can’t reach a server on its own…' },
            { mark: 'model', ok: false, say: '…servers only talk to their client.' },
            { set: 'user', sub: 'allow save_file?', say: 'The model picks <b>save_file</b>. The host can ask you first.' },
            { from: 'user', to: 'model', token: '👍', say: 'You approve.' },
            { from: 'model', to: 'client', token: '🎯' },
            { from: 'client', to: 'server', token: '📞', say: 'The client sends <b>tools/call</b> as a JSON-RPC request with id 12.' },
            { from: 'server', to: 'client', token: '✅', say: 'The reply carries the same id 12: “saved”.' },
            { from: 'client', to: 'model', token: '✅', say: 'Only now can the model tell you it’s done.' },
            { mark: 'client', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A user asks a host app to turn a document into a PDF. The model has picked the convert_to_pdf tool. What happens next?',
      options: [
        'The model opens its own connection to the converter server',
        'The MCP client sends tools/call to the server, then hands the result back to the model',
        'The server sends tools/list to the client',
        'The model tells the user the PDF is ready',
      ],
      answer: 1,
      why: 'The model only chooses. Its MCP client makes the call, and the model replies only after it has read the result.',
    },
  },

  'mcp-primitives': {
    steps: [
      {
        title: 'Three things a server can offer',
        text: `<p>An MCP server can offer three kinds of things, called <b>primitives</b>. The key question is <b>who is in control</b> of each:</p>
          <ul>
            <li><b>🛠️ Tools</b>: actions the <b>model</b> decides to call, with arguments it fills in.</li>
            <li><b>📄 Resources</b>: data the <b>app</b> reads into context. Each has an address (a URI), like <code>docs://faq</code>.</li>
            <li><b>📝 Prompts</b>: ready-made templates the <b>user</b> picks, often shown as slash commands.</li>
          </ul>
          <p>Think of a restaurant kitchen: the cook decides which appliances to use (tools), the manager hands over the recipe file (resources), and the customer picks a set menu (prompts).</p>`,
        terms: [
          ['Primitive', 'One of the three kinds of thing a server can offer.'],
          ['URI', 'An address that names a piece of data, like a web link.'],
        ],
        scene: {
          zones: [{ label: 'MCP server', at: [2.6, 0], w: 3.8, h: 8.2, color: 'orange' }],
          nodes: [
            { id: 'model', label: 'Model', sub: 'decides', icon: '🧠', color: 'gold', at: [-4.4, 2.5] },
            { id: 'app', label: 'Host app', sub: 'attaches data', icon: '🖥️', color: 'blue', at: [-4.4, 0] },
            { id: 'user', label: 'User', sub: 'picks', icon: '🙋', color: 'white', at: [-4.4, -2.5] },
            { id: 'tool', label: 'Tools', sub: 'actions', icon: '🛠️', color: 'green', at: [2.6, 2.5] },
            { id: 'res', label: 'Resources', sub: 'data by URI', icon: '📄', color: 'teal', at: [2.6, 0] },
            { id: 'prompt', label: 'Prompts', sub: 'templates', icon: '📝', color: 'purple', at: [2.6, -2.5] },
          ],
          links: [
            { from: 'model', to: 'tool', two: true },
            { from: 'app', to: 'res', two: true },
            { from: 'user', to: 'prompt', two: true },
          ],
          flow: [
            { from: 'model', to: 'tool', token: '🛠️', say: '<b>Tools</b>: the model decides when to call them.' },
            { from: 'tool', to: 'model', token: '📬', say: 'It fills in the arguments and gets a result back.' },
            { from: 'res', to: 'app', token: '📄', say: '<b>Resources</b>: the app chooses which data to read into context.' },
            { from: 'user', to: 'prompt', token: '📝', say: '<b>Prompts</b>: the user picks a template, like a slash command.' },
            { pulse: ['model', 'app', 'user'], say: 'Ask: who is in control? That tells you the primitive.' },
          ],
        },
      },
      {
        title: 'Watch one: a shop’s server',
        text: `<p>Arun builds an MCP server for his online saree shop. Let’s sort what it offers:</p>
          <ul>
            <li><code>check_stock(sku)</code>: the model calls it to look something up → <b>tool</b>.</li>
            <li><code>refund_order(order_id)</code>: an action that changes things → <b>tool</b>.</li>
            <li>The returns policy at <code>shop://policies/returns</code>: text to read → <b>resource</b>.</li>
            <li>“/apology-email”, filled in with a customer’s name: a template staff pick → <b>prompt</b>.</li>
          </ul>
          <p>Notice that a tool can simply look things up. What makes it a tool is that the <b>model</b> decides to call it.</p>`,
        scene: {
          nodes: [
            { id: 'server', label: 'Saree shop server', icon: '🏪', color: 'gold', at: [0, 2.4], w: 3.8 },
            { id: 'tool', label: '🛠️ Tool', color: 'green', at: [-3.6, -1.6] },
            { id: 'res', label: '📄 Resource', color: 'teal', at: [0, -1.6] },
            { id: 'prompt', label: '📝 Prompt', color: 'purple', at: [3.6, -1.6] },
          ],
          links: [{ from: 'server', to: 'tool' }, { from: 'server', to: 'res' }, { from: 'server', to: 'prompt' }],
          flow: [
            { from: 'server', to: 'tool', token: '🔍', say: 'check_stock(sku): the model calls it to look up → <b>tool</b>.' },
            { from: 'server', to: 'tool', token: '💸', say: 'refund_order(order_id): an action with side effects → <b>tool</b>.' },
            { from: 'server', to: 'res', token: '📜', say: 'The returns policy at shop://policies/returns → <b>resource</b>.' },
            { from: 'server', to: 'prompt', token: '✉️', say: '“/apology-email” for a named customer → <b>prompt</b>.' },
            { pulse: ['tool', 'res', 'prompt'], say: 'One server, three primitives, three different people in control.' },
          ],
        },
      },
      {
        title: 'Tricky cases',
        text: `<p>Three cases often fool people:</p>
          <ul>
            <li><b>Looking up is still a tool.</b> <code>find_orders(customer)</code> only reads, but the model decides to call it and fills in the argument.</li>
            <li><b>Changing data is still a resource.</b> A price list that updates every morning is still data the app reads by its address.</li>
            <li><b>Arguments don’t turn a prompt into a tool.</b> A template can take a name or a date. If a person picks it, it’s a prompt.</li>
          </ul>
          <p>Ask in order: does the model call it to act or look up? <b>Tool.</b> Is it data to read? <b>Resource.</b> Is it a template a person picks? <b>Prompt.</b></p>`,
        scene: {
          nodes: [
            { id: 'q1', label: 'Model calls it?', icon: '❓', color: 'white', at: [-3, 2.7], w: 3.2 },
            { id: 'q2', label: '❓ Data to read?', color: 'white', at: [-3, 0.1], w: 3.2 },
            { id: 'prompt', label: '📝 Prompt', sub: 'a person picks it', color: 'purple', at: [-3, -2.7], w: 3.2 },
            { id: 'tool', label: 'Tool', icon: '🛠️', color: 'green', at: [3, 2.7] },
            { id: 'res', label: 'Resource', icon: '📄', color: 'teal', at: [3, 0.1] },
          ],
          links: [
            { from: 'q1', to: 'tool', label: 'yes' }, { from: 'q1', to: 'q2', label: 'no' },
            { from: 'q2', to: 'res', label: 'yes' }, { from: 'q2', to: 'prompt', label: 'no' },
          ],
          flow: [
            { pulse: 'q1', say: '“Today’s price list”: does the model call it with arguments? No…' },
            { from: 'q1', to: 'q2', token: '📋', say: 'Is it data to read? Yes.' },
            { from: 'q2', to: 'res', token: '📋', say: 'So it’s a <b>resource</b>, even though it changes daily.' },
            { mark: 'res', ok: true },
            { pulse: 'q1', say: '“/weekly-report” template: the model doesn’t call it…' },
            { from: 'q1', to: 'q2', token: '🗒️', say: '…and it isn’t data to read into context.' },
            { from: 'q2', to: 'prompt', token: '🗒️', say: 'A person picks it: a <b>prompt</b>.' },
            { mark: 'prompt', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A school’s MCP server offers get_timetable(class_name). The model calls it when a parent asks about a class. Which primitive is it?',
      options: ['🛠️ Tool', '📄 Resource', '📝 Prompt'],
      answer: 0,
      why: 'It only reads data, but the model decides to call it and fills in the argument. Model-controlled means tool.',
    },
  },

  'mcp-server': {
    steps: [
      {
        title: 'A server, top to bottom',
        text: `<p>An MCP server is just a small program. In the official Python SDK, <b>FastMCP</b> handles the protocol for you: the handshake, the JSON-RPC messages, <code>tools/list</code> and <code>tools/call</code>. You write ordinary Python functions.</p>
          <p>A tidy server file reads top to bottom in this order:</p>
          <ol><li><b>Import</b> FastMCP.</li><li><b>Create</b> the server and give it a name.</li><li>Set up your <b>data</b>.</li><li>Define the <b>tools</b>.</li><li><b>Run</b> it.</li></ol>
          <p>Like opening a tea stall: fetch the kit, put up the signboard, stock the shelves, decide what you sell, then open the shutter.</p>`,
        terms: [
          ['SDK', 'A library that does the protocol work, so you write only your own logic.'],
          ['FastMCP', 'The part of the official Python SDK that turns functions into MCP tools.'],
        ],
        code: 'from mcp.server.fastmcp import FastMCP\nmcp = FastMCP("canteen")',
        scene: {
          nodes: [
            { id: 'imp', label: 'Import', sub: 'FastMCP', icon: '📦', color: 'teal', at: [-6.4, 0], hidden: true },
            { id: 'make', label: 'Create', sub: 'mcp = FastMCP(…)', icon: '🪧', color: 'gold', at: [-3.2, 0], hidden: true },
            { id: 'data', label: 'Data', sub: 'MENU = {…}', icon: '🗃️', color: 'blue', at: [0, 0], hidden: true },
            { id: 'tools', label: 'Tools', sub: '@mcp.tool()', icon: '🛠️', color: 'purple', at: [3.2, 0], hidden: true },
            { id: 'run', label: 'Run', sub: 'mcp.run()', icon: '▶️', color: 'green', at: [6.4, 0], hidden: true },
          ],
          links: [{ from: 'imp', to: 'make' }, { from: 'make', to: 'data' }, { from: 'data', to: 'tools' }, { from: 'tools', to: 'run' }],
          flow: [
            { show: 'imp', say: '1. Import FastMCP from the official SDK.' },
            { show: 'make', say: '2. Create the server object and name it “canteen”.' },
            { show: 'data', say: '3. Set up the data your tools will use.' },
            { show: 'tools', say: '4. Turn Python functions into tools.' },
            { show: 'run', say: '5. Start the server, last of all.' },
            { pulse: ['imp', 'make', 'data', 'tools', 'run'], say: 'Python reads the file top to bottom, so this order matters.' },
          ],
        },
      },
      {
        title: 'Watch one: a function becomes a tool',
        text: `<p>Here is a tool for the canteen server. Three parts turn a plain function into a tool:</p>
          <ul>
            <li><b><code>@mcp.tool()</code></b> sits on the line <b>directly above</b> <code>def</code>. This decorator registers the function with the server.</li>
            <li><b>Type hints</b> (<code>day: str</code>, <code>-&gt; str</code>) become the tool’s input schema, so the model knows what to pass.</li>
            <li>The <b>docstring</b>, the first line <i>inside</i> the function, becomes the tool’s description in <code>tools/list</code>.</li>
          </ul>
          <p>The indented body underneath does the real work and returns the result.</p>`,
        code: '@mcp.tool()\ndef todays_lunch(day: str) -> str:\n    """Return the canteen lunch for a given day."""\n    return MENU.get(day.lower(), "Nothing listed.")',
        scene: {
          nodes: [
            { id: 'deco', label: '@mcp.tool()', icon: '🏷️', color: 'purple', at: [-4.4, 2.5], w: 3 },
            { id: 'hints', label: 'def + type hints', sub: 'day: str → str', icon: '🔤', color: 'blue', at: [-4.4, 0], w: 3 },
            { id: 'doc', label: 'Docstring', sub: 'first line inside', icon: '💬', color: 'teal', at: [-4.4, -2.5], w: 3 },
            { id: 'entry', label: 'tools/list entry', sub: 'empty so far', icon: '📋', color: 'gold', at: [2.8, 0], w: 3.6 },
          ],
          links: [{ from: 'deco', to: 'entry' }, { from: 'hints', to: 'entry' }, { from: 'doc', to: 'entry' }],
          flow: [
            { from: 'deco', to: 'entry', token: '🏷️', say: 'The decorator registers todays_lunch as a tool.' },
            { set: 'entry', sub: 'name: todays_lunch' },
            { from: 'hints', to: 'entry', token: '🔤', say: 'Type hints become the input schema: “day” must be a string.' },
            { set: 'entry', sub: 'input: day (string)' },
            { from: 'doc', to: 'entry', token: '💬', say: 'The docstring becomes the description the model reads.' },
            { set: 'entry', sub: '+ description' },
            { mark: 'entry', ok: true, say: 'Any host that asks <b>tools/list</b> now sees a complete tool.' },
          ],
        },
      },
      {
        title: 'Start it and connect',
        text: `<p>The last two lines start the server. <code>if __name__ == "__main__":</code> means “only when this file is run directly”. Indented under it, <code>mcp.run()</code> starts serving and keeps going until it is stopped.</p>
          <p>By default it uses the <b>stdio</b> transport: the host launches your file as a local process and they swap JSON-RPC messages through its standard input and output. A remote server would use <b>Streamable HTTP</b> instead.</p>
          <p>Then the usual sequence begins: <code>initialize</code>, then <code>tools/list</code>, and your tool appears in the host.</p>`,
        terms: [
          ['stdio', 'Standard input and output: the host runs your server as a local process and talks through its pipes.'],
          ['Streamable HTTP', 'The transport for servers that run remotely, over the network.'],
        ],
        code: 'if __name__ == "__main__":\n    mcp.run()          # stdio by default',
        scene: {
          nodes: [
            { id: 'host', label: 'Host app', sub: 'e.g. Claude Desktop', icon: '🖥️', color: 'blue', at: [-4.2, 0.4], w: 2.9 },
            { id: 'server', label: 'server.py', sub: 'not running', icon: '🐍', color: 'green', at: [3.8, 0.4], w: 2.9 },
            { id: 'pipe', label: 'stdio = local pipes', shape: 'note', at: [-0.2, -2], w: 3.6 },
          ],
          links: [{ from: 'host', to: 'server', two: true }],
          flow: [
            { from: 'host', to: 'server', token: '🚀', say: 'The host launches server.py as a local process.' },
            { set: 'server', sub: 'serving', say: '<b>mcp.run()</b> starts serving and keeps running.' },
            { from: 'host', to: 'server', token: '🤝', say: '<b>initialize</b>: both sides agree on what they support.' },
            { from: 'server', to: 'host', token: '🤝' },
            { from: 'host', to: 'server', token: '📋', say: 'The client asks <b>tools/list</b>…' },
            { from: 'server', to: 'host', token: '🍛', say: '…and todays_lunch appears, ready for the model to use.' },
            { mark: 'host', ok: true },
          ],
        },
      },
      {
        title: 'Order rules and common bugs',
        text: `<p>Python runs a file from top to bottom, so order matters:</p>
          <ul>
            <li><b>Import before use.</b> <code>FastMCP</code> must be imported before you create <code>mcp</code>.</li>
            <li><b>Create before decorating.</b> <code>@mcp.tool()</code> needs <code>mcp</code> to exist already.</li>
            <li><b>Decorator, def, docstring, body</b>, in that order, with the docstring and body indented.</li>
            <li><b>Run last.</b> <code>mcp.run()</code> keeps serving and doesn’t return, so a tool written below it isn’t registered while the server runs.</li>
          </ul>
          <p>Data such as a dictionary usually sits near the top: after the server is created, before the tools that use it.</p>`,
        scene: {
          nodes: [
            { id: 'l1', label: 'import FastMCP', color: 'teal', at: [-2.6, 2.8], w: 4.2 },
            { id: 'l2', label: 'mcp = FastMCP(…)', color: 'gold', at: [-2.6, 1.4], w: 4.2 },
            { id: 'l3', label: 'MENU = {…}', color: 'blue', at: [-2.6, 0], w: 4.2 },
            { id: 'l4', label: '@mcp.tool() + def', color: 'purple', at: [-2.6, -1.4], w: 4.2 },
            { id: 'l5', label: 'if main: mcp.run()', color: 'green', at: [-2.6, -2.8], w: 4.2 },
            { id: 'note', label: 'Python reads top → bottom', shape: 'note', at: [3.4, 2.1], w: 4.4 },
            { id: 'bad', label: 'tool below run()', color: 'red', at: [3.4, -2.8], w: 3.6, hidden: true },
          ],
          flow: [
            { pulse: 'l1', say: 'Imports first: nothing else works without them.' },
            { pulse: 'l2', say: 'Create mcp before any <b>@mcp.tool()</b> refers to it.' },
            { pulse: 'l3', say: 'Data near the top, ready for the tools.' },
            { pulse: 'l4', say: 'Decorator directly above def, then the docstring, then the body.' },
            { pulse: 'l5', say: '<b>mcp.run()</b> goes last: it serves until stopped.' },
            { show: 'bad', say: 'A tool written below run() isn’t registered while the server runs.' },
            { mark: 'bad', ok: false },
          ],
        },
      },
    ],
    check: {
      q: 'In a FastMCP tool, where does the docstring “Return the weather for a city.” belong?',
      options: [
        'On the line directly above @mcp.tool()',
        'As the first line inside the function, just below def',
        'After mcp.run(), at the bottom of the file',
        'Before the import, at the very top',
      ],
      answer: 1,
      why: 'A docstring is the first statement inside a function. FastMCP reads it as the tool’s description, which the model sees in tools/list.',
    },
  },
};
