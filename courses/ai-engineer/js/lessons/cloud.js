// Lessons for ☁️ Cloud Citadel. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// tonight's traffic forecast for the autoscaling lessons (req/s, 5 pm to 10 pm)
const RUSH = [400, 900, 1600, 1100, 500, 300];
const rush = (x) => RUSH[Math.min(5, Math.max(0, Math.round(x) - 1))];
const HOURS = [[1, '5 pm'], [2, '6 pm'], [3, '7 pm'], [4, '8 pm'], [5, '9 pm'], [6, '10 pm']];

export default {
  'cl-docker': {
    steps: [
      {
        title: 'An image is a stack of cached layers',
        text: `<p>A <b>Dockerfile</b> is a recipe for an <b>image</b>: your app plus everything it needs to run, packed so it runs the same on any machine.</p>
          <p>Docker builds the image as a <b>stack of layers</b>, one per instruction, each on top of the last. It also <b>caches</b> every layer. When you rebuild, an instruction whose inputs haven’t changed is skipped, and its cached layer is reused instantly.</p>
          <p>That cache is why a second build can take seconds instead of minutes.</p>`,
        terms: [
          ['Image', 'A packaged snapshot of your app and everything it needs.'],
          ['Layer', 'The change one instruction makes, stacked on the layers below it.'],
          ['Container', 'A running copy of an image.'],
        ],
        scene: {
          nodes: [
            { id: 'l1', label: 'FROM node:20-slim', sub: 'the base image', color: 'blue', at: [-1.8, -2.9], w: 6.2, h: 1.15, hidden: true },
            { id: 'l2', label: 'WORKDIR /srv', sub: 'the work folder', color: 'teal', at: [-1.8, -1.45], w: 6.2, h: 1.15, hidden: true },
            { id: 'l3', label: 'COPY package*.json ./', sub: 'the dependency list', color: 'gold', at: [-1.8, 0], w: 6.2, h: 1.15, hidden: true },
            { id: 'l4', label: 'RUN npm ci --omit=dev', sub: 'install the packages', color: 'orange', at: [-1.8, 1.45], w: 6.2, h: 1.15, hidden: true },
            { id: 'l5', label: 'COPY src/ ./src/', sub: 'your code', color: 'green', at: [-1.8, 2.9], w: 6.2, h: 1.15, hidden: true },
            { id: 'b', label: '⏱️ build time', sub: 'not built yet', color: 'white', at: [4.8, 0], w: 3.2 },
          ],
          flow: [
            { show: 'l1', say: 'Each instruction adds one layer on top of the last. It starts from a base image.' },
            { show: 'l2', say: 'Then the folder to work in.' },
            { show: 'l3', say: 'Copy in the list of packages the app needs…' },
            { show: 'l4', say: '…and install them. This layer is the slow one.' },
            { show: 'l5', say: 'Your own code goes on top.' },
            { set: 'b', sub: 'first build: 95 s', say: 'The first build runs every instruction: about 95 seconds.' },
            { pulse: ['l1', 'l2', 'l3', 'l4', 'l5'], say: 'Rebuild with nothing changed: every layer is found in the cache…' },
            { set: 'b', sub: 'rebuild: 1 s', say: '…so the rebuild takes about a second.' },
            { mark: 'b', ok: true },
          ],
        },
      },
      {
        title: 'One change rebuilds every layer above it',
        text: `<p>Each layer is built on top of the ones below it. So when an instruction, or a file it copies, <b>changes</b>, Docker rebuilds that layer <b>and every layer after it</b>, even if those later instructions are exactly the same.</p>
          <p>Now picture a Dockerfile that copies the whole project, code included, <b>before</b> installing the packages. Fixing one typo changes that copy layer, so the slow install runs again on every single build.</p>`,
        example: '<p>Ten small code edits a day with this order: 10 × 90 s = 15 minutes spent reinstalling packages that never changed.</p>',
        scene: {
          nodes: [
            { id: 'l1', label: 'FROM node:20-slim', sub: 'the base image', color: 'blue', at: [-1.8, -2.9], w: 6.2, h: 1.15 },
            { id: 'l2', label: 'WORKDIR /srv', sub: 'the work folder', color: 'teal', at: [-1.8, -1.45], w: 6.2, h: 1.15 },
            { id: 'l3', label: 'COPY . ./', sub: 'all files, code included', color: 'green', at: [-1.8, 0], w: 6.2, h: 1.15 },
            { id: 'l4', label: 'RUN npm ci --omit=dev', sub: 'install the packages', color: 'orange', at: [-1.8, 1.45], w: 6.2, h: 1.15 },
            { id: 'l5', label: 'CMD ["node", "src/server.js"]', sub: 'the start command', color: 'purple', at: [-1.8, 2.9], w: 6.2, h: 1.15 },
            { id: 'edit', label: '✏️ edit server.js', sub: 'fix one typo', color: 'gold', at: [4.8, 1.2], w: 3.2 },
            { id: 'time', label: '⏱️ rebuild', sub: 'waiting…', color: 'white', at: [4.8, -1.2], w: 3.2 },
          ],
          flow: [
            { from: 'edit', to: 'l3', token: '✏️', say: 'You fix one typo in server.js. The files copied here have changed.' },
            { mark: 'l1', ok: true, say: 'The base image and folder are unchanged: both come from the cache.' },
            { mark: 'l2', ok: true },
            { mark: 'l3', ok: false, say: 'The copy layer must be rebuilt…' },
            { mark: 'l4', ok: false, say: '…and so must every layer after it, including the slow install.' },
            { mark: 'l5', ok: false },
            { set: 'time', sub: 'about 90 s', say: 'The packages never changed, yet each typo fix costs about 90 seconds.' },
            { mark: 'time', ok: false },
          ],
        },
      },
      {
        title: 'Rarely-changing steps first, your code last',
        text: `<p>Order the instructions by <b>how often their inputs change</b>, from least to most often:</p>
          <ol>
            <li><b>FROM</b>: the base image.</li>
            <li><b>WORKDIR</b>: the folder to work in.</li>
            <li>Copy <b>only the dependency list</b>, then <b>install</b> it. These change only when you add a package.</li>
            <li>Copy <b>your code</b>: it changes all the time.</li>
            <li><b>EXPOSE</b> the port and set <b>CMD</b>, the start command, at the end.</li>
          </ol>
          <p>Now a code edit rebuilds only the last few layers, in seconds.</p>`,
        code: 'FROM node:20-slim\nWORKDIR /srv\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY src/ ./src/\nEXPOSE 3000\nCMD ["node", "src/server.js"]',
        scene: {
          nodes: [
            { id: 'l1', label: 'FROM node:20-slim', color: 'blue', at: [-1.8, -3.3], w: 6.2, h: 0.8 },
            { id: 'l2', label: 'WORKDIR /srv', color: 'teal', at: [-1.8, -2.2], w: 6.2, h: 0.8 },
            { id: 'l3', label: 'COPY package*.json ./', color: 'gold', at: [-1.8, -1.1], w: 6.2, h: 0.8 },
            { id: 'l4', label: 'RUN npm ci --omit=dev', color: 'orange', at: [-1.8, 0], w: 6.2, h: 0.8 },
            { id: 'l5', label: 'COPY src/ ./src/', color: 'green', at: [-1.8, 1.1], w: 6.2, h: 0.8 },
            { id: 'l6', label: 'EXPOSE 3000', color: 'mint', at: [-1.8, 2.2], w: 6.2, h: 0.8 },
            { id: 'l7', label: 'CMD ["node", "src/server.js"]', color: 'purple', at: [-1.8, 3.3], w: 6.2, h: 0.8 },
            { id: 'edit', label: '✏️ edit server.js', sub: 'fix one typo', color: 'gold', at: [4.8, 1.2], w: 3.2 },
            { id: 'time', label: '⏱️ rebuild', sub: 'waiting…', color: 'white', at: [4.8, -1.2], w: 3.2 },
          ],
          flow: [
            { from: 'edit', to: 'l5', token: '✏️', say: 'The same typo fix. This time only the files in src/ have changed.' },
            { pulse: ['l1', 'l2', 'l3', 'l4'], say: 'Everything below the code is unchanged, so it all comes from the cache.' },
            { mark: 'l4', ok: true, say: 'The slow install is skipped.' },
            { mark: 'l5', ok: false, say: 'Only the code layer is rebuilt…' },
            { pulse: ['l6', 'l7'], say: '…plus EXPOSE and CMD above it, which take no time at all.' },
            { set: 'time', sub: 'about 2 s', say: 'About 2 seconds instead of 90.' },
            { mark: 'time', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'A Dockerfile copies the whole project, then runs a 3-minute dependency install, then sets the start command. Every one-line code edit now means a 3-minute build. What fixes it?',
      options: [
        'Move the start command to the top of the file',
        'Build on a faster machine',
        'Copy only the dependency list and install it first, then copy the rest of the code',
      ],
      answer: 2,
      why: 'A changed layer rebuilds everything after it. With the install before the code copy, code edits leave the install layer cached.',
    },
  },

  'cl-scale': {
    steps: [
      {
        title: 'Capacity = servers × rate',
        text: `<p>Each server can handle a fixed number of <b>requests per second</b> (req/s). Your <b>capacity</b> is</p>
          <p><code>capacity = servers × rate per server</code></p>
          <p>Traffic above capacity is <b>dropped</b>: those users get errors or time-outs. To cover a demand, divide it by the rate and <b>round up</b>, because you can’t run part of a server.</p>`,
        example: '<p>A Pune food-delivery app’s servers each handle 250 req/s. At 900 req/s, 3 servers give 750, so 150 req/s are dropped: 1 request in 6. 900 ÷ 250 = 3.6, so you need <b>4</b> servers, giving 1,000 req/s.</p>',
        scene: {
          nodes: [
            { id: 'demand', label: 'traffic', sub: '900 req/s', icon: '📱', color: 'white', at: [-5, 0.2], w: 2.6 },
            { id: 's1', label: 'server', sub: '250 req/s', color: 'teal', at: [-0.6, 1.4] },
            { id: 's2', label: 'server', sub: '250 req/s', color: 'teal', at: [2.2, 1.4] },
            { id: 's3', label: 'server', sub: '250 req/s', color: 'teal', at: [-0.6, -1] },
            { id: 's4', label: 'server', sub: '250 req/s', color: 'green', at: [2.2, -1], hidden: true },
            { id: 'cap', label: 'capacity', sub: '750 req/s', color: 'gold', at: [6, 1.4], w: 2.6 },
            { id: 'drop', label: 'dropped', sub: '150 req/s', color: 'red', at: [6, -1], w: 2.6, hidden: true },
          ],
          links: [
            { from: 'demand', to: 's1' }, { from: 'demand', to: 's2' },
            { from: 'demand', to: 's3' }, { from: 'demand', to: 's4' },
          ],
          flow: [
            { pulse: ['s1', 's2', 's3'], say: 'Three servers. Each can handle 250 requests a second.' },
            { from: 'demand', to: 's1', token: '📱', say: 'At 7 pm, 900 requests a second arrive.' },
            { from: 'demand', to: 's3', token: '📱' },
            { pulse: 'cap', say: 'Capacity: 3 servers × 250 = 750 requests a second.' },
            { show: 'drop', say: 'The other 150 a second are dropped: 1 user in 6 gets an error.' },
            { show: 's4', say: '900 ÷ 250 = 3.6, and you can’t run 0.6 of a server: round up to 4.' },
            { set: 'cap', sub: '1,000 req/s', say: '4 × 250 = 1,000 requests a second: enough for 900.' },
            { hide: 'drop', say: 'Nothing is dropped now.' },
            { mark: 'cap', ok: true },
          ],
        },
      },
      {
        title: 'Servers take time to boot: scale up early',
        text: `<p>A new server isn’t ready the moment you ask for it: it must start, load your app and warm up. Here, say that takes <b>an hour</b>. A server you add now only serves from <b>next hour</b>.</p>
          <p>If you wait until the traffic arrives, you are always an hour late. The rush hits capacity that is still booting, and requests are dropped.</p>
          <p>So read the <b>forecast</b>, and add servers <b>before</b> each rise.</p>`,
        scene: {
          plot: {
            x: [0.5, 6.5], y: [0, 2000], w: 9, h: 5.4, grid: 0,
            xTicks: HOURS, yTicks: [[0, '0'], [500, '500'], [1000, '1,000'], [1500, '1,500'], [2000, '2,000']],
            yLabel: 'req/s',
            items: [
              { id: 'c1', band: [[0.55, 1.45], [0, 500]], color: 'green', hidden: true },
              { id: 'c2', band: [[1.55, 2.45], [0, 500]], color: 'green', hidden: true },
              { id: 'c3', band: [[2.55, 3.45], [0, 1000]], color: 'green', hidden: true },
              { id: 'c4', band: [[3.55, 4.45], [0, 1250]], color: 'green', hidden: true },
              { id: 'c5', band: [[4.55, 5.45], [0, 500]], color: 'green', hidden: true },
              { id: 'c6', band: [[5.55, 6.45], [0, 500]], color: 'green', hidden: true },
              { id: 'd2', band: [[1.55, 2.45], [500, 900]], color: 'red', label: 'dropped', off: [-0.15, 0], hidden: true },
              { id: 'd3', band: [[2.55, 3.45], [1000, 1600]], color: 'red', label: 'dropped', hidden: true },
              { id: 'traffic', curve: rush, color: 'gold', thick: 0.07, label: 'traffic', off: [-0.7, 0], hidden: true },
            ],
          },
          flow: [
            { show: 'traffic', say: 'Tonight’s forecast for a food app: the dinner rush peaks at 1,600 req/s at 7 pm.' },
            { show: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'], say: 'Scaling late: servers are added when traffic arrives, so the green capacity is ready an hour later.' },
            { show: ['d2', 'd3'], say: 'At 6 and 7 pm the rush meets servers still booting. Requests are dropped.' },
            { say: 'Over the evening, about 1 request in 5 is lost.' },
            { move: ['c2', 'c3'], to: [[[1.55, 2.45], [0, 1000]], [[2.55, 3.45], [0, 1750]]], dur: 1.2, say: 'Scale early instead: start servers an hour before the forecast rises.' },
            { hide: ['d2', 'd3'], say: 'Capacity is ready when the rush arrives. Nothing is dropped.' },
            { mark: 'c3', ok: true },
          ],
        },
      },
      {
        title: 'Scale down fast, and weigh SLA against cost',
        text: `<p>You pay for every server for every hour it runs, <b>even while it boots</b>. Removing one is instant, so the moment traffic falls, <b>scale down</b>.</p>
          <p>Two numbers score a plan:</p>
          <ul>
            <li><b>SLA</b>: the share of requests you served. Teams often promise 98% or more.</li>
            <li><b>Cost</b>: server-hours × the hourly price.</li>
          </ul>
          <p>In Kubernetes, a <b>HorizontalPodAutoscaler</b> (HPA) adds or removes copies of your app to keep a metric, such as average CPU, near a target. It reacts to load that has already arrived, so keep spare room before known peaks.</p>`,
        terms: [['SLA', 'Service level agreement: a promise such as “98% of requests served”.']],
        example: '<p>The early plan runs 4, 7, 7, 5, 2 and 2 servers: 27 server-hours, ₹2,160 at ₹80 an hour, with 100% served. Keeping 7 servers all evening: 42 server-hours, ₹3,360.</p>',
        scene: {
          plot: {
            x: [0.5, 6.5], y: [0, 8], w: 9, h: 5.4, grid: 0,
            xTicks: HOURS, yTicks: [0, 2, 4, 6, 8], yLabel: 'servers',
            items: [
              { id: 'all7', band: [[0.5, 6.5], [0, 7]], color: 'orange', hidden: true },
              { id: 'b1', bar: [1, 4], width: 0.6, color: 'green', label: '4', hidden: true },
              { id: 'b2', bar: [2, 7], width: 0.6, color: 'green', label: '7', hidden: true },
              { id: 'b3', bar: [3, 7], width: 0.6, color: 'green', label: '7', hidden: true },
              { id: 'b4', bar: [4, 5], width: 0.6, color: 'green', label: '5', hidden: true },
              { id: 'b5', bar: [5, 2], width: 0.6, color: 'green', label: '2', hidden: true },
              { id: 'b6', bar: [6, 2], width: 0.6, color: 'green', label: '2', hidden: true },
            ],
          },
          flow: [
            { show: 'all7', say: 'Playing safe, the orange area: 7 servers from 5 pm to 10 pm. That is 42 server-hours.' },
            { show: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], say: 'Following the forecast: 4, 7, 7, 5, 2 and 2 servers. Only 27 server-hours.' },
            { pulse: ['b4', 'b5', 'b6'], say: 'From 8 pm traffic falls. Removing servers is instant, so drop them right away.' },
            { pulse: 'b1', say: 'At 5 pm you pay for 4, though only 2 are ready: booting servers cost too.' },
            { say: 'Both plans serve 100% of requests. The forecast plan costs about 36% less.' },
            { mark: 'b6', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'Each server handles 300 req/s and takes an hour to boot. It is 2 pm, 3 servers are running, and the forecast says 1,500 req/s at 3 pm. What should you do now?',
      options: [
        'Wait until 3 pm and add servers when the traffic arrives',
        'Start 2 more servers now, so 5 are ready at 3 pm',
        'Start 1 more now: 4 servers is close enough',
      ],
      answer: 1,
      why: '1,500 ÷ 300 = 5 servers, and new ones need an hour to boot, so start them now. With 4 you would have only 1,200 req/s and drop 300 req/s.',
    },
  },

  'cl-k8s': {
    steps: [
      {
        title: 'Pods, nodes and the scheduler',
        text: `<p>In <b>Kubernetes</b> your app runs as <b>pods</b>: small running units, each holding one or a few containers. The machines they run on are <b>nodes</b>.</p>
          <p>You don’t pick the machines. You declare what you want, such as 3 copies of the shop app, and the <b>scheduler</b> finds a node for each pod.</p>
          <p>Every pod states a <b>CPU request</b>: the CPU it reserves. The scheduler only places a pod where the requests already on that node, plus the new one, fit within the node’s capacity.</p>`,
        terms: [
          ['Pod', 'The smallest unit Kubernetes runs: one or a few containers together.'],
          ['Node', 'One machine, real or virtual, in the cluster.'],
          ['CPU request', 'The CPU a pod reserves. A node’s requests can’t add up to more than it has.'],
        ],
        code: '# a pod asks for the CPU it needs\ncontainers:\n- name: search\n  image: example/search:1.4\n  resources:\n    requests:\n      cpu: "3"',
        scene: {
          plot: {
            x: [0, 8], y: [0, 8], w: 9, h: 5.6, grid: 2,
            xTicks: [[1, 'node A'], [3, 'node B'], [5, 'node C'], [7, 'pending']], yTicks: [0, 2, 4, 6, 8], yLabel: 'CPU',
            items: [
              { id: 'cap', arrow: [[0.2, 6], [5.8, 6]], head: false, color: 'red', label: 'capacity', off: [0.4, 0.35] },
              { id: 'shop1', band: [[0.3, 1.7], [0, 2]], color: 'teal', label: 'shop-1', off: [0, -1] },
              { id: 'cache', band: [[0.3, 1.7], [2, 5]], color: 'orange', label: 'cache', off: [0, -1.35] },
              { id: 'shop2', band: [[2.3, 3.7], [0, 2]], color: 'teal', label: 'shop-2', off: [0, -1] },
              { id: 'report', band: [[4.3, 5.7], [0, 4]], color: 'blue', label: 'report', off: [0, -1.7] },
              { id: 'search', band: [[6.3, 7.7], [0, 3]], color: 'gold', label: 'search', off: [0, -1.35] },
            ],
          },
          flow: [
            { pulse: ['shop1', 'cache', 'shop2', 'report'], say: 'Three nodes with 6 CPU each. Running pods have reserved their CPU requests.' },
            { pulse: 'search', say: 'A new pod, search, requests 3 CPU. Where can it go?' },
            { move: 'search', to: [[0.3, 1.7], [5, 8]], say: 'Node A already has 5 CPU reserved: 5 + 3 = 8, over its 6.' },
            { mark: 'search', ok: false },
            { move: 'search', to: [[4.3, 5.7], [4, 7]], say: 'Node C: 4 + 3 = 7. Still too much.' },
            { mark: 'search', ok: false },
            { move: 'search', to: [[2.3, 3.7], [2, 5]], say: 'Node B: 2 + 3 = 5, within 6. It fits.' },
            { mark: 'search', ok: true, say: 'The scheduler runs this check for every pod, on every node.' },
          ],
        },
      },
      {
        title: 'Labels and spread rules narrow the choice',
        text: `<p>CPU isn’t the only rule. Two more decide where a pod may land:</p>
          <ul>
            <li><b>Node selector</b>: nodes carry <b>labels</b> such as <code>disktype=ssd</code>. A pod that asks for a label only goes to nodes that have it, e.g. a search index that needs fast disks.</li>
            <li><b>Pod anti-affinity</b>: replicas of one app must sit on <b>different</b> nodes, so one broken machine can’t take every copy down.</li>
          </ul>
          <p>The scheduler filters out every node that breaks a rule, then picks among the rest.</p>`,
        code: 'spec:\n  nodeSelector:\n    disktype: ssd    # only nodes with this label\n  containers:\n  - name: search\n    image: example/search:1.4\n    resources:\n      requests: {cpu: "2"}',
        scene: {
          nodes: [
            { id: 'new', label: 'search-2', sub: 'needs SSD · 2 CPU', color: 'gold', at: [0, 2.6], w: 3.6 },
            { id: 'nA', label: 'node A · HDD', sub: 'shop-1 · 4 CPU free', icon: '🖥️', color: 'grey', at: [-4.4, 0], w: 3.6 },
            { id: 'nB', label: 'node B · SSD', sub: 'search-1 · 3 CPU free', icon: '🖥️', color: 'teal', at: [0, 0], w: 3.6 },
            { id: 'nC', label: 'node C · SSD', sub: 'shop-2 · 2 CPU free', icon: '🖥️', color: 'teal', at: [4.4, 0], w: 3.6 },
          ],
          flow: [
            { pulse: 'new', say: 'search-2 needs 2 CPU and an SSD, and must not share a node with search-1.' },
            { from: 'new', to: 'nA', token: '?', say: 'Node A has room, but no SSD label: the node selector rules it out.' },
            { mark: 'nA', ok: false },
            { from: 'new', to: 'nB', token: '?', say: 'Node B has an SSD and room, but search-1 already runs there.' },
            { mark: 'nB', ok: false, say: 'Anti-affinity: two search replicas may not share a node.' },
            { from: 'new', to: 'nC', token: '?', say: 'Node C: SSD label, 2 CPU free, no search pod yet.' },
            { mark: 'nC', ok: true, say: 'Every rule passes, so search-2 lands on node C.' },
            { set: 'nC', sub: 'shop-2, search-2 · 0 free' },
          ],
        },
      },
      {
        title: 'A node dies: its pods go pending',
        text: `<p>Machines fail. When a node stops responding, Kubernetes treats its pods as lost and creates replacements, which wait as <b>Pending</b>: wanted, but with no node yet.</p>
          <p>The scheduler then places each pending pod on a surviving node, under the <b>same rules</b>: CPU must fit, labels must match, replicas must spread.</p>
          <p>If no surviving node can take a pod, it stays Pending until there is room. Then you <b>add a node</b>, or a cluster autoscaler adds one for you.</p>`,
        scene: {
          zones: [{ label: 'Pending', at: [-2.95, -1.75], w: 7, h: 2.3, color: 'orange' }],
          nodes: [
            { id: 'nA', label: 'node A', sub: 'web-1, api · 2 free', color: 'teal', at: [-4.6, 1.9], w: 3.6 },
            { id: 'nB', label: 'node B', sub: 'web-2, queue · 1 free', color: 'teal', at: [0, 1.9], w: 3.6 },
            { id: 'nC', label: 'node C', sub: 'worker · 2 free', color: 'teal', at: [4.6, 1.9], w: 3.6 },
            { id: 'nD', label: 'node D (new)', sub: '6 free', color: 'green', at: [4.6, -1.6], w: 3.6, hidden: true },
            { id: 'p1', label: 'web-2', sub: 'needs 2 CPU', color: 'gold', at: [-4.6, -1.6], w: 2.8, hidden: true },
            { id: 'p2', label: 'queue', sub: 'needs 3 CPU', color: 'gold', at: [-1.3, -1.6], w: 2.8, hidden: true },
          ],
          flow: [
            { pulse: ['nA', 'nB', 'nC'], say: 'Three nodes with 6 CPU each, all running.' },
            { hide: 'nB', say: 'Node B crashes, and its pods are lost with it.' },
            { show: ['p1', 'p2'], say: 'Replacements wait as Pending: web-2 needs 2 CPU, queue needs 3.' },
            { from: 'p1', to: 'nC', token: 'web-2', say: 'web-2 can’t join web-1 on node A, but node C has 2 CPU free.' },
            { set: 'nC', sub: 'worker, web-2 · 0 free' },
            { hide: 'p1' },
            { pulse: 'p2', say: 'queue needs 3 CPU. Node A has 2, node C none: it stays Pending.' },
            { show: 'nD', say: 'Add a node: a new machine with 6 free CPU joins the cluster.' },
            { from: 'p2', to: 'nD', token: 'queue', say: 'queue is scheduled there. Every pod runs again.' },
            { mark: 'nD', ok: true },
          ],
        },
      },
      {
        title: 'Make room: picky pods first',
        text: `<p>Some pods can run almost anywhere. Others are <b>picky</b>: they need a special label, a lot of CPU, or must avoid their own replicas. Picky pods have the fewest places to go, so <b>place them first</b>.</p>
          <p>Sometimes a flexible pod sits on the only node a picky pod can use. Then <b>reschedule the flexible pod</b> onto another node with room (adding a node if none has room), and the picky pod takes its place.</p>`,
        example: '<p>A training job needs the <code>gpu=true</code> label and 4 CPU. The only GPU node has 6 CPU, but a web pod already uses 3 of them. Move the web pod to a plain node, and the job fits.</p>',
        scene: {
          plot: {
            x: [0, 6], y: [0, 7], w: 8, h: 5.6, grid: 2,
            xTicks: [[1, 'GPU node'], [3, 'plain node'], [5, 'pending']], yTicks: [0, 2, 4, 6], yLabel: 'CPU',
            items: [
              { id: 'cap', arrow: [[0.2, 6], [3.8, 6]], head: false, color: 'red', label: 'capacity', off: [0.4, 0.35] },
              { id: 'web', band: [[0.3, 1.7], [0, 3]], color: 'teal', label: 'web-3', off: [0, -1.5] },
              { id: 'api', band: [[2.3, 3.7], [0, 2]], color: 'blue', label: 'api', off: [0, -1.1] },
              { id: 'train', band: [[4.3, 5.7], [0, 4]], color: 'gold', label: 'train', off: [0, -1.9] },
            ],
          },
          flow: [
            { pulse: 'train', say: 'A training job needs the gpu label and 4 CPU. Only one node has that label.' },
            { pulse: 'web', say: 'But a web pod uses 3 of its 6 CPU. 3 + 4 = 7: too much.' },
            { mark: 'train', ok: false, say: 'So the job is stuck in Pending.' },
            { move: 'web', to: [[2.3, 3.7], [2, 5]], say: 'The web pod can run anywhere. Reschedule it onto the plain node: 2 + 3 = 5.' },
            { move: 'train', to: [[0.3, 1.7], [0, 4]], say: 'Now the GPU node is free, and the job takes 4 of its 6 CPU.' },
            { mark: 'train', ok: true, say: 'Place picky pods first, and let flexible pods fill the gaps.' },
          ],
        },
      },
    ],
    check: {
      q: 'Node X (8 CPU, no SSD) has 5 CPU free and runs <code>pay-1</code>. Node Y (8 CPU, SSD) has 3 CPU free. A new pod <code>pay-2</code> needs 2 CPU, has no SSD rule, and must not share a node with another pay replica. Where can it go?',
      options: [
        'Node Y: node X already runs a pay replica',
        'Node X: it has the most free CPU',
        'Neither: it stays Pending until you add a node',
      ],
      answer: 0,
      why: 'Anti-affinity rules out X, whatever its free CPU. Y has room, and an SSD label doesn’t keep out pods that don’t ask for one.',
    },
  },
};
