// Lessons for 🌲 Classic Forest. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// Twelve mangoes: x₁ = how soft, x₂ = how sweet. The line x₁ + 2x₂ = 10 separates them.
const RIPE = [[7, 3], [8, 4.5], [5, 4], [9, 1.6], [6.5, 5], [3.6, 4.7]];
const RAW = [[1.5, 1], [3, 1.8], [2, 3.5], [5, 0.9], [3.8, 0.5], [6.2, 0.35]];
const mangoes = (extra = {}) => [
  ...RIPE.map((p, i) => ({ id: `r${i + 1}`, point: p, color: 'gold', ...extra })),
  ...RAW.map((p, i) => ({ id: `g${i + 1}`, point: p, color: 'green', ...extra })),
];

// Twelve homes in three groups (means (2, 4), (8, 4.5) and (5.6, 1.2)).
const HOMES = {
  P1: [1, 4.6], P2: [2.8, 5], P3: [3, 3.4], P4: [1.2, 3],
  Q1: [7, 5.3], Q2: [9, 5], Q3: [8.6, 3.6], Q4: [7.4, 4.1],
  R1: [4.6, 1.7], R2: [6.4, 2.1], R3: [6.6, 0.5], R4: [4.8, 0.5],
};
const homes = () => Object.entries(HOMES).map(([id, p]) => ({ id, point: p, icon: '🏠' }));

// A field: fertiliser x (0–8) and harvest y. 7 training points, 6 held-out validation points.
const TRAIN = [[0.5, 2.2], [1.7, 3.5], [2.9, 3.4], [4.1, 4.5], [5.3, 4], [6.5, 3.4], [7.7, 1.3]];
const VAL = [[1.1, 2.7], [2.3, 3.8], [3.5, 4.3], [4.7, 4.2], [5.9, 3.2], [7.1, 2.3]];
const field = (hidden) => [
  ...TRAIN.map((p, i) => ({ id: `t${i + 1}`, point: p, color: 'gold' })),
  ...VAL.map((p, i) => ({ id: `v${i + 1}`, point: p, color: 'green', size: 0.32, hidden })),
];
const VAL_IDS = VAL.map((_, i) => `v${i + 1}`);
// Least-squares and ridge fits to TRAIN, as polynomials in t = (x − 4) / 4 (worked out offline).
const poly = (...w) => (x) => w.reduce((s, c, i) => s + c * ((x - 4) / 4) ** i, 0);
const DEG1 = poly(3.1926, -0.2738);
const DEG2 = poly(4.2716, -0.1237, -3.0026);
const DEG6 = poly(4.4552, 2.0827, -11.3408, -9.5653, 35.7707, 9.1164, -32.1978);
const RIDGE_MID = poly(4.0748, 0.5062, -1.434, -0.7532, -0.9177, -0.2582, -0.881); // λ = 0.03
const RIDGE_BIG = poly(3.2005, -0.0064, -0.0204, -0.0078, -0.0185, -0.0074, -0.0157); // λ = 100
// drawn right to left, so the curve's label sits at its left end
const leftward = (f) => [...Array(81)].map((_, i) => [8 - i / 10, f(8 - i / 10)]);
const FIELD_AXES = {
  x: [0, 8], y: [0, 6], w: 9, h: 5.4,
  xTicks: [0, 2, 4, 6, 8], yTicks: [0, 2, 4, 6], xLabel: 'fertiliser x', yLabel: 'harvest y',
};

export default {
  'ml-line': {
    steps: [
      {
        title: 'One straight line, two labels',
        text: `<p>A <b>classifier</b> gives each example a label. A <b>linear classifier</b> does it with one straight line.</p>
          <p>Here every mango is a point: <b>x₁</b> is how soft it is and <b>x₂</b> how sweet. Draw a line across the board. Points on one side get the label “ripe”; points on the other side get “raw”. To label a new mango, you only check which side of the line it falls on.</p>
          <p><b>Accuracy</b> is the share of points that land on their correct side.</p>`,
        terms: [
          ['Label', 'The answer the model gives, such as “ripe” or “raw”.'],
          ['Accuracy', 'Correct labels ÷ all points, as a percentage.'],
        ],
        example: '<p>The upright line in the picture puts 3 of the 12 mangoes on the wrong side. Its accuracy is 9 ÷ 12 = 75%. A perfect line puts every mango on its own side: 100%.</p>',
        scene: {
          plot: {
            x: [0, 10], y: [0, 6], w: 9.5, h: 5.7,
            xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6], xLabel: 'softness x₁', yLabel: 'sweetness x₂',
            items: [
              ...mangoes({ hidden: true }),
              { id: 'line', arrow: [[5.6, 0], [5.6, 6]], head: false, color: 'red', thick: 0.06, hidden: true },
            ],
          },
          flow: [
            { show: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], say: 'Each mango is a point: x₁ = how soft, x₂ = how sweet. Gold ones are ripe.' },
            { show: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], say: 'Green ones are still raw.' },
            { show: 'line', say: 'A linear classifier draws one straight line across the board.' },
            { pulse: ['r1', 'r2', 'r4', 'r5', 'g6'], say: 'Every point to the right of it gets the label <b>ripe</b>…' },
            { pulse: ['r3', 'r6', 'g1', 'g2', 'g3', 'g4', 'g5'], say: '…and every point to the left gets <b>raw</b>.' },
            { mark: 'r3', ok: false, say: 'Two ripe mangoes sit on the raw side: mistakes.' },
            { mark: 'r6', ok: false },
            { mark: 'g6', ok: false, say: 'And one raw mango sits on the ripe side.' },
            { say: 'Accuracy: 9 of the 12 are on their correct side, so 75%.' },
          ],
        },
      },
      {
        title: 'The maths: w·x + b',
        text: `<p>The line comes from a <b>score</b>. For a point x = (x₁, x₂), the classifier works out <code>s = w₁·x₁ + w₂·x₂ + b</code>, written <b>w·x + b</b>. A positive score means ripe, a negative one raw, and the line is where the score is exactly 0.</p>
          <ul>
            <li>The <b>weights</b> w = (w₁, w₂) form an arrow at right angles to the line, pointing to the positive side. Turn the arrow and the line <b>turns</b> with it.</li>
            <li>The <b>bias</b> b is a single number. Change it and the line <b>slides</b> sideways, keeping its angle.</li>
          </ul>`,
        example: '<p>With w = (1, 2) and b = −10, the mango (7, 3) scores 1·7 + 2·3 − 10 = +3: ripe. The mango (2, 3.5) scores 2 + 7 − 10 = −1: raw.</p>',
        scene: {
          plot: {
            x: [0, 10], y: [0, 6], at: [-2, 0], w: 8.5, h: 5.1,
            xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6], xLabel: 'softness x₁', yLabel: 'sweetness x₂',
            items: [
              { id: 'line', arrow: [[0, 5], [10, 0]], head: false, color: 'red', thick: 0.06, hidden: true },
              { id: 'w', arrow: [[4, 3], [5, 5]], color: 'orange', label: 'w = (1, 2)', hidden: true },
              { id: 'm', point: [7, 3], color: 'gold', label: '(7, 3)', off: [-0.6, 0], hidden: true },
            ],
          },
          nodes: [
            { id: 'eq', label: 'the line', sub: 'x₁ + 2x₂ − 10 = 0', color: 'teal', at: [5, 1.1], w: 3.6 },
            { id: 'sc', label: 'mango (7, 3)', sub: 'score +3: ripe', color: 'gold', at: [5, -1.3], w: 3.6 },
          ],
          flow: [
            { show: 'line', say: 'The line is every point where the score <b>w·x + b</b> is exactly 0.' },
            { show: 'w', say: 'w = (1, 2) is an arrow at right angles to the line.' },
            { show: 'm', say: 'Mango (7, 3) scores 1·7 + 2·3 − 10 = +3: positive, so ripe.' },
            { move: ['line', 'w'], to: [[[1, 6], [7, 0]], [[4, 3], [5, 4]]], say: 'Turn w to (1, 1), with b = −7: the line <b>turns</b>.' },
            { set: 'eq', sub: 'x₁ + x₂ − 7 = 0' },
            { set: 'w', sub: 'w = (1, 1)' },
            { move: ['line', 'w'], to: [[[5, 6], [10, 1]], [[6, 5], [7, 6]]], say: 'Keep w, change b from −7 to −11: the line <b>slides</b>, same angle.' },
            { set: 'eq', sub: 'x₁ + x₂ − 11 = 0' },
            { set: 'sc', sub: 'score −1: raw', say: 'The mango is now on the other side: 7 + 3 − 11 = −1.' },
          ],
        },
      },
      {
        title: 'Turn to the gap, then slide into it',
        text: `<p>Steering a line by hand works best in two stages:</p>
          <ol>
            <li><b>Turn</b> until the line runs the same way as the gap between the two groups.</li>
            <li><b>Slide</b> it, keeping that angle, until it sits inside the gap.</li>
          </ol>
          <p>Check the accuracy after every move, and look at which points are still on the wrong side.</p>
          <p><b>Logistic regression</b> learns the line for you. It turns the score into a probability with the <b>sigmoid</b>, σ(s) = 1 / (1 + e⁻ˢ), then adjusts w and b step by step to lower its loss on the training points.</p>`,
        code: 'import numpy as np\nw, b = np.array([1.0, 2.0]), -10.0\nmango = np.array([7, 3])\ns = w @ mango + b            # 3.0: the ripe side\np = 1 / (1 + np.exp(-s))     # sigmoid: 0.95\nprint(s, round(p, 2))',
        scene: {
          plot: {
            x: [0, 10], y: [0, 6], at: [-1.8, 0], w: 8.5, h: 5.1,
            xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6], xLabel: 'softness x₁', yLabel: 'sweetness x₂',
            items: [
              ...mangoes(),
              { id: 'line', arrow: [[5.6, 0], [5.6, 6]], head: false, color: 'red', thick: 0.06 },
            ],
          },
          nodes: [{ id: 'acc', label: 'accuracy', sub: '9 / 12 = 75%', icon: '🎯', color: 'gold', at: [5, 0], w: 3 }],
          flow: [
            { pulse: 'acc', say: 'Start from the upright line: 9 of 12 right, 75%.' },
            { move: 'line', to: [[0, 4], [8, 0]], say: '<b>Turn</b> first, until the line runs along the gap between the groups.' },
            { set: 'acc', sub: '11 / 12 = 92%', say: 'Better: only one raw mango is still on the wrong side.' },
            { pulse: 'g3' },
            { move: 'line', to: [[0, 5], [10, 0]], say: 'Then <b>slide</b> it, same angle, until it sits inside the gap.' },
            { set: 'acc', sub: '12 / 12 = 100%', say: 'Every mango is on its own side: 100%.' },
            { mark: 'acc', ok: true },
            { say: 'Logistic regression makes these moves for you, guided by its loss.' },
          ],
        },
      },
    ],
    check: {
      q: 'Your line already runs parallel to the gap between two groups, but it sits too far to one side, so several points are wrong. What should you change?',
      options: [
        'Only the weights w, to turn the line',
        'Only the bias b, to slide the line into the gap',
        'Add more points to the smaller group',
      ],
      answer: 1,
      why: 'w sets the line’s direction and b shifts it without turning. The angle is already right, so sliding with b moves it into the gap.',
    },
  },

  'ml-kmeans': {
    steps: [
      {
        title: 'Grouping points nobody labelled',
        text: `<p>So far every point came with a label. <b>Clustering</b> finds groups in points that have <b>no labels</b> at all.</p>
          <p><b>K-means</b> starts with <b>k</b> centres, then repeats two steps:</p>
          <ol>
            <li><b>Assign</b>: every point joins its nearest centre.</li>
            <li><b>Update</b>: every centre moves to the <b>mean</b> (the middle) of its points.</li>
          </ol>
          <p>When a round changes nothing, it has <b>converged</b>. You choose k, the number of groups, yourself.</p>`,
        terms: [
          ['Centre', 'A point that stands for its group: here, a chai stall.'],
          ['Mean', 'The average position: the average x and the average y.'],
        ],
        example: '<p>A chai company wants 3 stalls near its 12 regular customers. K-means with k = 3 suggests where: each stall ends up in the middle of one cluster of homes.</p>',
        scene: {
          plot: {
            x: [0, 10], y: [0, 6], w: 9.5, h: 5.7, xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6],
            items: [
              ...homes(),
              { id: 'A', point: [4, 3.4], color: 'gold', size: 0.55, label: 'A', hidden: true },
              { id: 'B', point: [9.4, 2.6], color: 'orange', size: 0.55, label: 'B', hidden: true },
              { id: 'C', point: [7.6, 0.4], color: 'teal', size: 0.55, label: 'C', hidden: true },
            ],
          },
          flow: [
            { say: 'Twelve homes and no labels. Where should 3 chai stalls go?' },
            { show: ['A', 'B', 'C'], say: 'Start: drop 3 centres, A, B and C, anywhere.' },
            { pulse: ['P1', 'P2', 'P3', 'P4', 'Q1', 'R1'], say: '<b>Assign</b>: each home joins its nearest centre. These six are nearest A.' },
            { pulse: ['Q2', 'Q3', 'Q4'], say: 'These three pick B…' },
            { pulse: ['R2', 'R3', 'R4'], say: '…and these three pick C.' },
            { move: ['A', 'B', 'C'], to: [[3.27, 3.83], [8.33, 4.23], [5.93, 1.03]], say: '<b>Update</b>: each centre moves to the mean of its homes.' },
            { pulse: ['Q1', 'R1'], say: 'Assign again: these two are now nearer B and C, so they switch.' },
            { move: ['A', 'B', 'C'], to: [[2, 4], [8, 4.5], [5.6, 1.2]], say: 'Update again: each centre lands in the middle of one group.' },
            { say: 'Another round changes nothing: k-means has <b>converged</b>.' },
          ],
        },
      },
      {
        title: 'Inertia: the score k-means lowers',
        text: `<p>How good is a set of centres? K-means measures it with <b>inertia</b>: for every point, take the distance to its centre, square it, and add them all up.</p>
          <p><code>inertia = Σ (distance to its centre)²</code></p>
          <p>A squared distance is (gap across)² + (gap up)². Small inertia means tight groups.</p>
          <p>Neither step can raise it. Assigning picks the nearest centre, and the mean is the one spot with the smallest total squared distance to its points.</p>`,
        example: '<p>Homes at (1, 1.5), (3, 1.5) and (2, 4.5) share a stall at (2, 3.5): the squared distances are 1² + 2² = 5, then 5 and 1, a total of 11. At their mean, (2, 2.5), they are 2, 2 and 4: a total of 8.</p>',
        scene: {
          plot: {
            x: [0, 9], y: [0, 5], at: [-1.8, 0], w: 8.1, h: 4.5, xTicks: [0, 3, 6, 9], yTicks: [0, 1, 2, 3, 4, 5],
            items: [
              { id: 'l1', arrow: [[1, 1.5], [2, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'l2', arrow: [[3, 1.5], [2, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'l3', arrow: [[2, 4.5], [2, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'l4', arrow: [[6, 3.5], [7, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'l5', arrow: [[8, 3.5], [7, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'l6', arrow: [[7, 0.5], [7, 3.5]], head: false, color: 'grey', hidden: true },
              { id: 'h1', point: [1, 1.5], icon: '🏠' },
              { id: 'h2', point: [3, 1.5], icon: '🏠' },
              { id: 'h3', point: [2, 4.5], icon: '🏠' },
              { id: 'h4', point: [6, 3.5], icon: '🏠' },
              { id: 'h5', point: [8, 3.5], icon: '🏠' },
              { id: 'h6', point: [7, 0.5], icon: '🏠' },
              { id: 'A', point: [2, 3.5], color: 'gold', size: 0.5 },
              { id: 'B', point: [7, 3.5], color: 'orange', size: 0.5 },
            ],
          },
          nodes: [{ id: 'inertia', label: 'inertia', sub: '?', icon: '📏', color: 'teal', at: [4.9, 0], w: 3.2 }],
          flow: [
            { show: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'], say: 'Each home links to its nearest stall.' },
            { pulse: ['h1', 'h2', 'h3'], say: 'Left stall: squared distances 5, 5 and 1. They add up to 11.' },
            { pulse: ['h4', 'h5', 'h6'], say: 'Right stall: 1, 1 and 9. Also 11.' },
            { set: 'inertia', sub: '11 + 11 = 22', say: 'Inertia is the grand total: 22.' },
            { move: ['A', 'B', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6'], to: [[2, 2.5], [7, 2.5], [2, 2.5], [2, 2.5], [2, 2.5], [7, 2.5], [7, 2.5], [7, 2.5]], say: 'Now move each stall to the <b>mean</b> of its homes.' },
            { set: 'inertia', sub: '8 + 8 = 16', say: 'The squared distances become 2, 2 and 4 on each side: inertia 16.' },
            { mark: 'inertia', ok: true, say: 'No other spot does better. That is why k-means uses the mean.' },
          ],
        },
      },
      {
        title: 'Bad starts get stuck',
        text: `<p>K-means always settles, but not always on the best answer. It finds a <b>local optimum</b>: no round can improve it, yet a better set of centres exists.</p>
          <p>The classic trap: <b>two centres share one group</b> while <b>one centre sits between two groups</b>. Each centre only moves to the mean of the points it already has, so nothing ever changes.</p>
          <p>The fix: move a centre into a group that has no centre of its own, then run a round. Libraries avoid the trap with spread-out starts (<b>k-means++</b>) and several restarts (<code>n_init</code>), keeping the run with the lowest inertia.</p>`,
        scene: {
          plot: {
            x: [0, 10], y: [0, 6], at: [-1.8, 0], w: 8.5, h: 5.1, xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 2, 4, 6],
            items: [
              ...homes(),
              { id: 'A', point: [1.8, 5.4], color: 'gold', size: 0.55, label: 'A' },
              { id: 'B', point: [2, 3], color: 'orange', size: 0.55, label: 'B' },
              { id: 'C', point: [6.8, 3.2], color: 'teal', size: 0.55, label: 'C' },
            ],
          },
          nodes: [{ id: 'inertia', label: 'inertia', sub: '48.4', icon: '📏', color: 'teal', at: [5, 0], w: 3 }],
          flow: [
            { pulse: ['A', 'B'], say: 'A bad start: A and B both sit in the left group.' },
            { pulse: 'C', say: 'C is alone, between the other two groups.' },
            { move: ['A', 'B', 'C'], to: [[1.9, 4.8], [2.1, 3.2], [6.8, 2.85]], say: 'One round: A and B split the left group; C takes both of the others.' },
            { set: 'inertia', sub: '46.6', say: 'Another round changes nothing. Inertia is stuck at 46.6.' },
            { move: 'B', to: [7.8, 5], say: 'The fix: move B into a group that has no centre of its own.' },
            { move: ['A', 'B', 'C'], to: [[2, 4], [8, 4.5], [5.6, 1.2]], say: 'Run a round: now every group gets its own centre.' },
            { set: 'inertia', sub: '15.9', say: 'Inertia falls from 46.6 to 15.9.' },
            { mark: 'inertia', ok: true },
            { say: 'Libraries do this with spread-out starts (k-means++) and many restarts (n_init).' },
          ],
        },
      },
    ],
    check: {
      q: 'You run k-means with k = 3. Rounds stop changing anything, but one centre sits between two obvious groups while two centres share a third group. What should you do?',
      options: [
        'Run many more rounds from the same positions',
        'Lower k to 2, because one centre is clearly not needed',
        'Move one of the sharing centres into the uncovered group (or restart from new starts), then run again',
      ],
      answer: 2,
      why: 'K-means is stuck in a local optimum, so more rounds change nothing. A better start, by hand or with k-means++ and several restarts, lets it find the lower-inertia answer.',
    },
  },

  'ml-overfit': {
    steps: [
      {
        title: 'Too simple, too wiggly',
        text: `<p>A <b>polynomial</b> curve is y = w₀ + w₁x + w₂x² + …, up to some power called its <b>degree</b>. Degree 1 is a straight line, degree 2 can bend once, and each extra degree allows another wiggle.</p>
          <ul>
            <li><b>Underfitting</b>: the curve is too simple to follow the real pattern.</li>
            <li><b>Overfitting</b>: the curve is so flexible that it also follows the <b>noise</b>, the random scatter in the points.</li>
          </ul>
          <p>With 7 training points, a degree-6 curve can pass through every one of them exactly. That looks perfect, and it isn’t.</p>`,
        terms: [['Noise', 'Random scatter in measurements: the next field won’t repeat it.']],
        scene: {
          plot: {
            ...FIELD_AXES,
            items: [
              ...field(true),
              { id: 'd1', curve: DEG1, color: 'teal', label: 'degree 1', hidden: true },
              { id: 'd6', curve: DEG6, color: 'red', label: 'degree 6', off: [-2.2, 0.3], hidden: true },
              { id: 'd2', curve: leftward(DEG2), color: 'orange', label: 'degree 2', off: [0.5, -0.75], hidden: true },
            ],
          },
          flow: [
            { say: 'Seven training points: fertiliser used, and the harvest that came back.' },
            { show: 'd1', say: 'Degree 1, a straight line: too simple to follow the hill. <b>Underfitting</b>.' },
            { hide: 'd1' },
            { show: 'd6', say: 'Degree 6 passes through all seven points exactly…' },
            { show: VAL_IDS, say: '…but new points from the same field land far from its wiggles. <b>Overfitting</b>.' },
            { hide: 'd6' },
            { show: 'd2', say: 'Degree 2, one smooth bend: close to the old points <b>and</b> the new ones.' },
          ],
        },
      },
      {
        title: 'Training error against validation error',
        text: `<p>To compare curves you need a number. The usual one is the <b>mean squared error</b> (MSE): for each point, take the gap between the curve and the point, square it, then average.</p>
          <p>Measure it on two sets of points:</p>
          <ul>
            <li><b>Training error</b>, on the points the curve was fitted to. A higher degree can always bend at least as close to them, so this never goes up.</li>
            <li><b>Validation error</b>, on points held back from the fit. It shows how the model does on data it has never seen.</li>
          </ul>`,
        example: '<p>On this field: degree 1 scores 0.99 on training and 0.58 on validation. Degree 6 scores 0.00 on training but 0.57 on validation. Degree 2 scores 0.11 and 0.02.</p>',
        scene: {
          plot: {
            x: [1, 6], y: [0, 1], w: 9, h: 5, grid: 0,
            xTicks: [1, 2, 3, 4, 5, 6], yTicks: [0, 0.5, 1], xLabel: 'degree', yLabel: 'error (MSE)',
            items: [
              { id: 'tr', curve: [[1, 0.99], [2, 0.11], [3, 0.07], [4, 0.05], [5, 0.04], [6, 0]], color: 'gold', label: 'training', off: [-0.5, 0.05], hidden: true },
              { id: 'va', curve: [[1, 0.58], [2, 0.02], [3, 0.09], [4, 0.12], [5, 0.16], [6, 0.57]], color: 'green', label: 'validation', hidden: true },
              { id: 'best', point: [2, 0.02], color: 'green', label: 'best: degree 2', off: [1, 0.7], hidden: true },
            ],
          },
          flow: [
            { show: 'tr', say: 'Training error: how far each curve is from the points it was fitted to.' },
            { say: 'It keeps falling as the degree grows, reaching 0 at degree 6.' },
            { show: 'va', say: 'Validation error: measured on held-out points the fit never saw.' },
            { pulse: 'va', say: 'It falls, then climbs again once the curve starts fitting noise.' },
            { show: 'best', say: 'Keep the degree with the <b>lowest validation error</b>: here, degree 2.' },
            { mark: 'best', ok: true },
          ],
        },
      },
      {
        title: 'Choose with the validation set',
        text: `<p>The rule: <b>fit</b> every candidate on the training points, <b>score</b> each one on the validation points, and <b>keep</b> the one with the lowest validation error.</p>
          <p>Never choose by training error: the most wiggly curve always wins that contest.</p>
          <p>The validation points must stay out of the fit, or they stop telling you anything new. Big projects also keep a third set, the <b>test set</b>, and use it once at the very end for an honest final score.</p>`,
        code: 'from sklearn.model_selection import train_test_split\n\n# hold back 30% of the data for validation\nx_tr, x_va, y_tr, y_va = train_test_split(\n    x, y, test_size=0.3, random_state=0)',
        scene: {
          nodes: [
            { id: 'data', label: 'All the data', sub: 'with answers', icon: '🗂️', color: 'white', at: [-5.3, 0], w: 2.8 },
            { id: 'train', label: 'Training set', sub: 'fit every degree', icon: '🏋️', color: 'gold', at: [-1, 2.4], w: 3.2 },
            { id: 'val', label: 'Validation set', sub: 'score each fit', icon: '🧪', color: 'green', at: [-1, -0.3], w: 3.2 },
            { id: 'test', label: 'Test set', sub: 'locked away', icon: '🔒', color: 'grey', at: [-1, -3], w: 3.2 },
            { id: 'pick', label: 'Best model', sub: '?', icon: '🏆', color: 'teal', at: [4.3, -0.3], w: 3.4 },
          ],
          links: [
            { from: 'data', to: 'train' }, { from: 'data', to: 'val' }, { from: 'data', to: 'test' },
            { from: 'train', to: 'val' }, { from: 'val', to: 'pick' },
          ],
          flow: [
            { from: 'data', to: 'train', token: '✂️', say: 'Split the data once, before fitting anything.' },
            { from: 'train', to: 'val', token: '1', say: 'Fit each candidate on the training set only, then score it on validation.' },
            { from: 'train', to: 'val', token: '2' },
            { from: 'train', to: 'val', token: '6' },
            { set: 'val', sub: '0.58 · 0.02 · 0.57', say: 'Validation errors for degrees 1, 2 and 6: 0.58, 0.02 and 0.57.' },
            { from: 'val', to: 'pick', token: '2', say: 'The lowest validation error wins.' },
            { set: 'pick', sub: 'degree 2' },
            { pulse: 'test', say: 'The test set is used once, at the very end, for an honest score.' },
          ],
        },
      },
    ],
    check: {
      q: 'Three models predict house prices. Training errors: A 0.01, B 0.20, C 0.90. Validation errors: A 0.85, B 0.24, C 0.95. Which should you keep?',
      options: [
        'B: it has the lowest validation error',
        'A: it has the lowest training error',
        'C: its two errors are the closest together',
      ],
      answer: 0,
      why: 'Validation error measures how a model does on new data. A has memorised its training points (overfitting), and C is too simple for both (underfitting).',
    },
  },

  'ml-reg': {
    steps: [
      {
        title: 'Wiggles need big weights',
        text: `<p>A polynomial is a sum of terms, each with its own <b>weight</b>: y = w₀ + w₁x + w₂x² + … + w₆x⁶.</p>
          <p>To bend sharply through every training point, the degree-6 curve from the last lesson needs <b>huge weights</b> that push in opposite directions and nearly cancel out. Small weights can only make gentle curves.</p>
          <p>That suggests another cure for overfitting: keep every term, but stop the weights growing big. In this boss the degree is locked at 9, so that is your only tool.</p>`,
        example: '<p>Fitted to the seven field points (with x rescaled to run from −1 to 1, as libraries usually do), the wiggly curve’s biggest weights are about +36 and −32. A smooth curve through the same points needs none bigger than about 1.4.</p>',
        scene: {
          plot: {
            x: [0, 7], y: [-40, 40], w: 9, h: 5.6, grid: 0,
            xTicks: [[1, 'w₁'], [2, 'w₂'], [3, 'w₃'], [4, 'w₄'], [5, 'w₅'], [6, 'w₆']], yTicks: [-40, -20, 0, 20, 40],
            yLabel: 'weight',
            items: [
              { id: 'b1', bar: [1, 2.08], width: 0.6, color: 'orange' },
              { id: 'b2', bar: [2, -11.34], width: 0.6, color: 'orange' },
              { id: 'b3', bar: [3, -9.57], width: 0.6, color: 'orange' },
              { id: 'b4', bar: [4, 35.77], width: 0.6, color: 'orange', label: '+35.8' },
              { id: 'b5', bar: [5, 9.12], width: 0.6, color: 'orange' },
              { id: 'b6', bar: [6, -32.2], width: 0.6, color: 'orange', label: '−32.2' },
            ],
          },
          flow: [
            { say: 'The six weights of the wiggly degree-6 curve.' },
            { pulse: ['b4', 'b6'], say: 'w₄ ≈ +36 and w₆ ≈ −32: huge, and pulling in opposite directions.' },
            { say: 'Their terms nearly cancel, and what is left over makes the wiggles.' },
            { move: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'], to: [0.51, -1.43, -0.75, -0.92, -0.26, -0.88], say: 'A smooth curve through the same points needs only small weights.' },
            { set: 'b4', sub: '−0.92' },
            { set: 'b6', sub: '−0.88', say: 'Small weights, gentle bends: the curve can’t chase every bit of noise.' },
          ],
        },
      },
      {
        title: 'The ridge penalty: λ·Σw²',
        text: `<p><b>Ridge regression</b> changes what “best fit” means. Instead of the training error alone, it makes this as small as possible:</p>
          <p><code>loss = training error + λ·Σw²</code></p>
          <p><b>Σw²</b> is the sum of the squared weights, so big weights cost a lot. <b>λ</b> (lambda) is the knob you set: the price of each unit of Σw². The constant w₀ is usually left out of the penalty, so the curve can still sit at the right height.</p>
          <p>Now a perfect fit with giant weights can lose to a looser fit with small ones.</p>`,
        example: '<p>Model A: training error 0.40, weights (6, −8), so Σw² = 36 + 64 = 100. Model B: error 0.90, weights (1, −2), so Σw² = 5. With λ = 0, A wins. With λ = 0.03, A’s loss is 0.40 + 3.00 = 3.40 and B’s is 0.90 + 0.15 = 1.05: B wins.</p>',
        scene: {
          plot: {
            x: [0, 3], y: [0, 4], w: 7, h: 5, grid: 0,
            xTicks: [[1, 'model A'], [2, 'model B']], yTicks: [0, 1, 2, 3, 4], yLabel: 'loss',
            items: [
              { id: 'eA', bar: [1, 0.4], width: 0.6, color: 'gold', label: '0.40', hidden: true },
              { id: 'eB', bar: [2, 0.9], width: 0.6, color: 'gold', label: '0.90', hidden: true },
              { id: 'pA', band: [[0.7, 1.3], [0.4, 0.42]], color: 'red', hidden: true },
              { id: 'pB', band: [[1.7, 2.3], [0.9, 0.92]], color: 'red', off: [0, 0.5], hidden: true },
            ],
          },
          flow: [
            { show: ['eA', 'eB'], say: 'Training error alone: model A fits better, 0.40 against 0.90.' },
            { say: 'With λ = 0 there is no penalty, so A has the lower loss.' },
            { show: ['pA', 'pB'], say: 'Now set λ = 0.03. Each model pays λ·Σw² on top.' },
            { move: ['pA', 'pB'], to: [[[0.7, 1.3], [0.4, 3.4]], [[1.7, 2.3], [0.9, 1.05]]], say: 'A pays 0.03 × 100 = 3.00. B pays only 0.03 × 5 = 0.15.' },
            { set: 'pA', sub: 'loss 3.40' },
            { set: 'pB', sub: 'loss 1.05', say: 'Totals: A 3.40, B 1.05.' },
            { mark: 'eB', ok: true, say: 'Now the model with small weights wins.' },
          ],
        },
      },
      {
        title: 'Too little, just right, too much',
        text: `<p>λ sets the balance, and both extremes fail:</p>
          <ul>
            <li><b>λ = 0</b>: no penalty. The weights grow huge and the curve wiggles through every training point: overfitting.</li>
            <li><b>A huge λ</b>: the penalty swamps everything. Every weight is squashed to almost 0 and the curve goes nearly flat: underfitting.</li>
            <li><b>A middle λ</b>: small enough to follow the hill, big enough to ignore the noise.</li>
          </ul>
          <p>Which λ counts as “middle” depends on the data, so try values spaced by factors of ten and keep the one with the lowest <b>validation</b> error.</p>`,
        example: '<p>On the field data at degree 6: λ = 0 gives a validation error of 0.57, λ = 100 gives 0.59, and λ = 0.03 gives 0.12.</p>',
        scene: {
          plot: {
            ...FIELD_AXES,
            items: [
              ...field(true),
              { id: 'r0', curve: DEG6, color: 'red', label: 'λ = 0', off: [-2.2, 0.3], hidden: true },
              { id: 'rbig', curve: RIDGE_BIG, color: 'teal', label: 'λ = 100', hidden: true },
              { id: 'rmid', curve: leftward(RIDGE_MID), color: 'orange', label: 'λ = 0.03', off: [0.5, -0.75], hidden: true },
            ],
          },
          flow: [
            { show: 'r0', say: 'λ = 0: no penalty, so the curve wiggles through every training point.' },
            { show: VAL_IDS, say: 'The held-out points disagree: validation error 0.57.' },
            { hide: 'r0' },
            { show: 'rbig', say: 'λ = 100: the penalty crushes every weight, and the curve goes almost flat.' },
            { say: 'Too stiff to follow the hill: validation error 0.59.' },
            { hide: 'rbig' },
            { show: 'rmid', say: 'λ = 0.03: small weights, one smooth hill. Validation error 0.12.' },
            { say: 'The winner sits in between. Test several values to find it.' },
          ],
        },
      },
      {
        title: 'Weight decay: ridge in deep learning',
        text: `<p>Neural networks are like the locked degree-9 curve: far more weights than the data needs. They use the same penalty under another name: <b>weight decay</b>.</p>
          <p>The slope (gradient) of λ·w² is 2λw, so each training step with learning rate <b>η</b> becomes</p>
          <p><code>w ← w − η·(error gradient + 2λ·w)</code></p>
          <p>In words: shrink every weight by the factor (1 − 2ηλ), then let the data push it. A weight the data doesn’t need fades towards 0. A weight the data keeps pushing settles where the push and the shrink balance.</p>`,
        code: 'import torch\nnet = torch.nn.Linear(64, 1)\nopt = torch.optim.AdamW(net.parameters(),\n                        lr=1e-3, weight_decay=0.05)',
        scene: {
          plot: {
            x: [0, 6], y: [0, 10], w: 9, h: 5.4,
            xTicks: [0, 2, 4, 6], yTicks: [0, 2, 4, 6, 8, 10], xLabel: 'training step', yLabel: 'weight value',
            items: [
              { id: 'bal', arrow: [[0, 6], [6, 6]], head: false, color: 'green', faint: true, hidden: true },
              { id: 'idle', point: [0, 8], color: 'grey', trail: true, label: 'unused weight', off: [0, -0.95] },
              { id: 'busy', point: [0, 9], color: 'gold', trail: true, label: 'useful weight' },
            ],
          },
          flow: [
            { say: 'Here η = 0.1 and λ = 1, so each step shrinks every weight by 20%.' },
            { move: ['idle', 'busy'], to: [[1, 6.4], [1, 8.4]], say: 'The unused weight only shrinks: 8, then 6.4…' },
            { move: ['idle', 'busy'], to: [[2, 5.12], [2, 7.92]], say: 'The useful one also gets a push of +1.2 from the data each step.' },
            { move: ['idle', 'busy'], to: [[3, 4.1], [3, 7.54]] },
            { move: ['idle', 'busy'], to: [[4, 3.28], [4, 7.23]] },
            { move: ['idle', 'busy'], to: [[5, 2.62], [5, 6.98]] },
            { move: ['idle', 'busy'], to: [[6, 2.1], [6, 6.79]], say: 'Unused weights fade towards 0. Useful ones level off.' },
            { show: 'bal', say: 'The useful one heads for 6, where the push (+1.2) equals the shrink (20% of 6).' },
          ],
        },
      },
    ],
    check: {
      q: 'A model with thousands of weights scores 0.01 error on its training data but 0.40 on validation data. What should you do with the ridge strength λ?',
      options: [
        'Set λ = 0, so nothing holds the fit back',
        'Raise λ step by step, keeping the value with the lowest validation error',
        'Make λ as large as possible, so every weight ends up near 0',
      ],
      answer: 1,
      why: 'The gap between training and validation error means overfitting, so the model needs more penalty. Too much flattens it, so test several values and let validation error decide.',
    },
  },
};
