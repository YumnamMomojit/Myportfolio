// Lessons for 🔷 Vector Valley. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// a small L of candies that the matrix lessons transform
const L = [[0, 0], [0, 0.5], [0, 1], [0, 1.5], [0.5, 0], [1, 0]];
const shape = (color = 'gold') => L.map((p, i) => ({ id: `p${i}`, point: p, color, size: 0.34 }));
const ids = L.map((_, i) => `p${i}`);
const apply = (M) => L.map(([x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y]);

export default {
  'vec-hop': {
    steps: [
      {
        title: 'A vector is an arrow',
        text: `<p>A <b>vector</b> is an arrow with a <b>direction</b> and a <b>length</b>. In 2D we write it as two numbers: how far it goes <b>across</b> (x) and how far <b>up</b> (y).</p>
          <p>The vector <b>(3, 4)</b> goes 3 across and 4 up. Its length, by Pythagoras, is √(3² + 4²) = 5.</p>
          <p>A vector has no fixed starting point: slide the same arrow anywhere and it is still (3, 4).</p>`,
        terms: [
          ['Components', 'The numbers inside: (x, y). A negative x points left, a negative y points down.'],
          ['Length', '√(x² + y²), the distance from the tail to the tip.'],
        ],
        scene: {
          plot: {
            x: [-1, 6], y: [-1, 5], w: 7.7, h: 6.6,
            xTicks: [0, 2, 4, 6], yTicks: [0, 2, 4],
            items: [
              { id: 'v', arrow: [[0, 0], [3, 4]], color: 'gold', label: 'v = (3, 4)', hidden: true },
              { id: 'cx', arrow: [[0, 0], [3, 0]], color: 'teal', label: '3 across', off: [-0.6, -0.65], faint: true, hidden: true },
              { id: 'cy', arrow: [[3, 0], [3, 4]], color: 'orange', label: '4 up', off: [0.75, -1.4], faint: true, hidden: true },
            ],
          },
          flow: [
            { show: 'v', say: 'A vector: an arrow from its tail to its tip.' },
            { show: 'cx', say: 'Its first number: 3 steps across…' },
            { show: 'cy', say: '…its second: 4 steps up.' },
            { set: 'v', sub: 'length 5', say: 'Its length comes from Pythagoras: √(3² + 4²) = 5.' },
            { hide: ['cx', 'cy'] },
            { move: 'v', to: [[2, 0.5], [5, 4.5]], say: 'Slide it somewhere else: it is still the same vector (3, 4).' },
          ],
        },
      },
      {
        title: 'Adding vectors: tip to tail',
        text: `<p>To add two vectors, put the <b>tail of the second on the tip of the first</b>. The sum is the arrow from the very start to the final tip.</p>
          <p>In numbers, just add the parts: <b>u = (3, 1)</b> plus <b>v = (1, 2)</b> is (3 + 1, 1 + 2) = <b>(4, 3)</b>.</p>
          <p>Order doesn’t matter: v + u lands on the same spot as u + v.</p>`,
        code: 'import numpy as np\nu = np.array([3, 1])\nv = np.array([1, 2])\nprint(u + v)        # [4 3]\nprint(v + u)        # [4 3]: same place',
        scene: {
          plot: {
            x: [-1, 5], y: [-1, 4], w: 8.4, h: 7,
            xTicks: [0, 2, 4], yTicks: [0, 2, 4],
            items: [
              { id: 'u', arrow: [[0, 0], [3, 1]], color: 'gold', label: 'u', hidden: true },
              { id: 'v', arrow: [[3, 1], [4, 3]], color: 'teal', label: 'v', off: [0.3, -0.95], hidden: true },
              { id: 'v2', arrow: [[0, 0], [1, 2]], color: 'teal', label: 'v', faint: true, hidden: true },
              { id: 'u2', arrow: [[1, 2], [4, 3]], color: 'gold', label: 'u', off: [-1.7, 0.1], faint: true, hidden: true },
              { id: 'sum', arrow: [[0, 0], [4, 3]], color: 'red', label: 'u + v = (4, 3)', off: [-0.4, 0.15], hidden: true },
              { id: 'ship', point: [0, 0], icon: '🚀', size: 0.5, trail: true },
            ],
          },
          flow: [
            { show: 'u', say: 'First, u = (3, 1).' },
            { move: 'ship', to: [3, 1], arc: 0.6, say: 'The ship flies along it, tip first.' },
            { show: 'v', say: 'v starts where u ends: tip to tail.' },
            { move: 'ship', to: [4, 3], arc: 0.6 },
            { hide: 'ship' },
            { show: 'sum', say: 'The sum goes straight from the start to the last tip: (4, 3).' },
            { show: ['v2', 'u2'], say: 'Take v first, then u: you land on the very same spot.' },
          ],
        },
      },
      {
        title: 'Mixing vectors to reach a point',
        text: `<p>With a few vectors you can reach many points by adding each one a whole number of times: <b>x·u + y·v</b>. That is a <b>linear combination</b>. Subtracting a vector (a negative count) walks it backwards.</p>
          <p>To find the mix for a target, look at the <b>gap</b> between where you are and where you want to be, and pick the arrows that close it. Or solve it: to reach (5, 5) with u = (3, 1) and v = (1, 2), you need 3x + y = 5 and x + 2y = 5, so x = 1 and y = 2.</p>`,
        example: '<p>u + 2v = (3, 1) + (2, 4) = <b>(5, 5)</b>. Three hops: u, then v, then v again (or in any order).</p>',
        scene: {
          plot: {
            x: [-1, 6], y: [-1, 6], w: 7.4, h: 7.4,
            xTicks: [0, 2, 4, 6], yTicks: [0, 2, 4, 6],
            items: [
              { id: 'star', point: [5, 5], icon: '⭐', size: 0.55, label: 'goal (5, 5)', off: [-1.3, -0.1] },
              { id: 'a1', arrow: [[0, 0], [3, 1]], color: 'gold', label: 'u', hidden: true },
              { id: 'a2', arrow: [[3, 1], [4, 3]], color: 'teal', label: 'v', off: [0.4, -0.95], hidden: true },
              { id: 'a3', arrow: [[4, 3], [5, 5]], color: 'teal', label: 'v', off: [0.45, -1.1], hidden: true },
              { id: 'ship', point: [0, 0], icon: '🚀', size: 0.5, trail: true, off: [-1.1, -0.9] },
            ],
          },
          flow: [
            { pulse: 'star', say: 'Goal: reach (5, 5) using u = (3, 1) and v = (1, 2).' },
            { pulse: 'ship', say: 'Solve 3x + y = 5 and x + 2y = 5: x = 1, y = 2.' },
            { show: 'a1' },
            { move: 'ship', to: [3, 1], arc: 0.6, say: 'One u…' },
            { set: 'ship', sub: '1u' },
            { show: 'a2' },
            { move: 'ship', to: [4, 3], arc: 0.6, say: '…plus one v…' },
            { set: 'ship', sub: '1u + 1v' },
            { show: 'a3' },
            { move: 'ship', to: [5, 5], arc: 0.6, say: '…plus another v lands exactly on the goal.' },
            { set: 'ship', sub: '1u + 2v' },
            { mark: 'star', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'You can use p = (2, 0) and q = (0, 3) as often as you like. Which mix lands on (4, 3)?',
      options: ['2p + q', 'p + 2q', 'p + q'],
      answer: 0,
      why: '2p + q = (4, 0) + (0, 3) = (4, 3). Add the parts: the x parts must make 4 and the y parts must make 3.',
    },
  },

  'vec-matrix': {
    steps: [
      {
        title: 'A matrix moves every point',
        text: `<p>A 2×2 <b>matrix</b> is a rule that moves every point of the plane at once. Write it as M = [[a, b], [c, d]] (top row, then bottom row). A point (x, y) goes to:</p>
          <p><b>(a·x + b·y, c·x + d·y)</b></p>
          <p>Take M = [[1, 0], [0, 2]]: x stays, y doubles. So (0, 1.5) lands on (0, 3), and the whole shape is stretched upwards.</p>`,
        code: 'import numpy as np\nM = np.array([[1, 0],\n              [0, 2]])\nprint(M @ np.array([0, 1.5]))   # [0. 3.]',
        scene: {
          plot: {
            x: [-1, 3], y: [-1, 4], w: 5.2, h: 6.5,
            xTicks: [0, 1, 2], yTicks: [0, 1, 2, 3],
            items: [
              ...shape('gold'),
              { id: 'tag', point: [0, 1.5], color: 'red', size: 0.38, label: '(0, 1.5)', off: [1.1, -0.5] },
            ],
          },
          flow: [
            { pulse: ids, say: 'An L made of candy points, before the matrix.' },
            { pulse: 'tag', say: 'Follow this point: (0, 1.5).' },
            { move: [...ids, 'tag'], to: [...apply([[1, 0], [0, 2]]), [0, 3]], dur: 1.2, say: 'M = [[1, 0], [0, 2]] moves every point at once: y doubles.' },
            { set: 'tag', sub: '(0, 1.5) → (0, 3)', say: 'a·x + b·y = 0 and c·x + d·y = 3.' },
          ],
        },
      },
      {
        title: 'Read a matrix by its columns',
        text: `<p>There is a faster way to read a matrix. Look at the two <b>unit arrows</b>: <b>î = (1, 0)</b> and <b>ĵ = (0, 1)</b>.</p>
          <ul>
            <li>The <b>first column</b> (a, c) is where î lands.</li>
            <li>The <b>second column</b> (b, d) is where ĵ lands.</li>
          </ul>
          <p>Every other point follows, because (x, y) is just x·î + y·ĵ. For M = [[1, 0], [1, 1]], î lands on (1, 1) and ĵ stays put: the L leans upwards to the right, a <b>shear</b>.</p>`,
        terms: [['Shear', 'One arrow stays put while the other tilts, so squares become slanted.']],
        scene: {
          plot: {
            x: [-1, 2.5], y: [-1, 2.5], w: 6, h: 6,
            xTicks: [0, 1, 2], yTicks: [0, 1, 2],
            items: [
              ...shape('white'),
              { id: 'i', arrow: [[0, 0], [1, 0]], color: 'gold', label: 'î', thick: 0.08, hidden: true },
              { id: 'j', arrow: [[0, 0], [0, 1]], color: 'green', label: 'ĵ', thick: 0.08, hidden: true },
            ],
          },
          flow: [
            { show: 'i', say: 'î = (1, 0), one step across.' },
            { show: 'j', say: 'ĵ = (0, 1), one step up.' },
            { move: 'i', to: [1, 1], say: 'First column of [[1, 0], [1, 1]] is (1, 1): î tilts up.' },
            { pulse: 'j', say: 'Second column is (0, 1): ĵ stays where it was.' },
            { move: ids, to: apply([[1, 0], [1, 1]]), dur: 1.2, say: 'Every point (x, y) follows to x·î + y·ĵ: the L is sheared.' },
          ],
        },
      },
      {
        title: 'Build any matrix from where î and ĵ go',
        text: `<p>To make a matrix that does what you want, decide where î and ĵ should land, then write those two places as the <b>columns</b>.</p>
          <ul>
            <li><b>Turn 90° clockwise</b>: î → (0, −1), ĵ → (1, 0), so M = [[0, 1], [−1, 0]].</li>
            <li><b>Mirror left-right</b>: î → (−1, 0), ĵ stays, so M = [[−1, 0], [0, 1]].</li>
            <li><b>Stretch</b>: make a column longer along its own axis.</li>
          </ul>
          <p>A classic mistake is writing the landing spots as rows instead of columns.</p>`,
        scene: {
          plot: {
            x: [-2, 2], y: [-2, 2], w: 6.2, h: 6.2,
            xTicks: [-2, -1, 0, 1, 2], yTicks: [-2, -1, 1, 2],
            items: [
              ...shape('teal'),
              { id: 'i', arrow: [[0, 0], [1, 0]], color: 'gold', label: 'î', thick: 0.08 },
              { id: 'j', arrow: [[0, 0], [0, 1]], color: 'green', label: 'ĵ', thick: 0.08 },
            ],
          },
          flow: [
            { pulse: ids, say: 'Goal: turn the L a quarter turn clockwise.' },
            { move: 'i', to: [0, -1], say: 'î must land on (0, −1): that is the first column.' },
            { move: 'j', to: [1, 0], say: 'ĵ must land on (1, 0): the second column.' },
            { move: ids, to: apply([[0, 1], [-1, 0]]), dur: 1.2, say: 'So M = [[0, 1], [−1, 0]], and the whole L turns with them.' },
          ],
        },
      },
    ],
    check: {
      q: 'A matrix sends î = (1, 0) to (0, 2) and ĵ = (0, 1) to (−1, 0). Written as [[a, b], [c, d]], which matrix is it?',
      options: ['[[0, −1], [2, 0]]', '[[0, 2], [−1, 0]]', '[[2, 0], [0, −1]]'],
      answer: 0,
      why: 'The columns are where î and ĵ land: first column (0, 2), second column (−1, 0). Writing them as rows gives the second option, the classic mix-up.',
    },
  },

  'vec-eigen': {
    steps: [
      {
        title: 'Most arrows get knocked off their line',
        text: `<p>When a matrix moves an arrow, it usually changes the arrow’s <b>direction</b> as well as its length.</p>
          <p>Take A = [[2, 2], [2, −1]] and the arrow v = (1, 0). Then A·v = (2·1 + 2·0, 2·1 − 1·0) = <b>(2, 2)</b>.</p>
          <p>v pointed along the x-axis; A·v points at 45°. It has been knocked off v’s line.</p>`,
        scene: {
          plot: {
            x: [-1, 4], y: [-1, 3], w: 7.5, h: 6,
            xTicks: [0, 1, 2, 3], yTicks: [0, 1, 2, 3],
            items: [
              { id: 'line', arrow: [[-1, 0], [4, 0]], head: false, color: 'ink', faint: true, label: 'v’s line', off: [-0.7, 0.05] },
              { id: 'v', arrow: [[0, 0], [1, 0]], color: 'gold', label: 'v', thick: 0.08 },
              { id: 'av', arrow: [[0, 0], [2, 2]], color: 'orange', label: 'A·v = (2, 2)', hidden: true },
            ],
          },
          flow: [
            { pulse: 'v', say: 'Start with v = (1, 0), lying along its dashed line.' },
            { show: 'av', say: 'Apply A: A·v = (2, 2).' },
            { mark: 'av', ok: false, say: 'It now points at 45°: off v’s line. Not an eigenvector.' },
          ],
        },
      },
      {
        title: 'Eigenvectors only stretch',
        text: `<p>A few special directions survive. An <b>eigenvector</b> v of A stays on its own line: A only <b>stretches</b> it by a number λ (lambda), its <b>eigenvalue</b>:</p>
          <p><b>A·v = λ·v</b></p>
          <p>Try v = (2, 1): A·v = (2·2 + 2·1, 2·2 − 1·1) = (6, 3). That is exactly 3·(2, 1), so v is an eigenvector with λ = 3.</p>`,
        terms: [
          ['Eigenvector', 'A direction the matrix doesn’t turn, only stretches or flips.'],
          ['Eigenvalue λ', 'How much it stretches: λ = 3 triples the length.'],
        ],
        scene: {
          plot: {
            x: [-1, 7], y: [-1, 4], w: 9.6, h: 6,
            xTicks: [0, 2, 4, 6], yTicks: [0, 1, 2, 3, 4],
            items: [
              { id: 'line', arrow: [[-1, -0.5], [7, 3.5]], head: false, color: 'ink', faint: true },
              { id: 'av', arrow: [[0, 0], [6, 3]], color: 'orange', label: 'A·v = (6, 3)', hidden: true },
              { id: 'v', arrow: [[0, 0], [2, 1]], color: 'gold', label: 'v = (2, 1)', off: [0, 0.15], thick: 0.08 },
            ],
          },
          flow: [
            { pulse: 'v', say: 'Now try v = (2, 1).' },
            { show: 'av', say: 'Apply A: A·v = (6, 3).' },
            { mark: 'av', ok: true, say: 'Still on v’s line, just 3 times longer: an eigenvector with λ = 3.' },
          ],
        },
      },
      {
        title: 'Flips count too, and pairs meet at right angles',
        text: `<p>An eigenvalue can be <b>negative</b>: the arrow flips to point the other way, but it stays on the same line, so it still counts. For v = (1, −2): A·v = (2 − 4, 2 + 2) = (−2, 4) = −2·v, so λ = −2.</p>
          <p>A 2×2 matrix has at most <b>two</b> eigen-directions. When the matrix is <b>symmetric</b> (b = c, as here), the two directions are always at <b>right angles</b>: (2, 1) and (1, −2) are perpendicular. Found one? The other is a quarter turn away.</p>`,
        scene: {
          plot: {
            x: [-3, 3], y: [-3, 5], w: 5.4, h: 7.2,
            xTicks: [-2, 0, 2], yTicks: [-2, 0, 2, 4],
            items: [
              { id: 'first', arrow: [[-3, -1.5], [3, 1.5]], head: false, color: 'gold', faint: true, label: 'λ = 3 line', off: [-0.6, 0.1] },
              { id: 'line', arrow: [[1.5, -3], [-2.5, 5]], head: false, color: 'ink', faint: true },
              { id: 'v', arrow: [[0, 0], [1, -2]], color: 'gold', label: 'v = (1, −2)', off: [0.5, 0], thick: 0.08 },
              { id: 'av', arrow: [[0, 0], [-2, 4]], color: 'orange', label: 'A·v = (−2, 4)', off: [1.1, 0], hidden: true },
            ],
          },
          flow: [
            { pulse: 'v', say: 'Try v = (1, −2).' },
            { show: 'av', say: 'A·v = (−2, 4): it points the other way…' },
            { mark: 'av', ok: true, say: '…but stays on the same line. λ = −2: a flip and a stretch.' },
            { pulse: 'first', say: 'The λ = 3 direction from before meets this line at a right angle.' },
          ],
        },
      },
      {
        title: 'Hunting eigenvectors by their lean',
        text: `<p>You can find an eigen-direction without solving any equations. Apply A and look at <b>which way A·v leans</b> compared with v. Turn v that way and try again.</p>
          <p>Repeating A·v (and keeping only its direction) swings the arrow towards the eigenvector with the <b>biggest |λ|</b>. This is <b>power iteration</b>, a real algorithm. Then use the right-angle shortcut for a symmetric matrix’s second direction.</p>
          <p>Why care? <b>PCA</b> finds the eigenvectors of a dataset’s covariance matrix: the directions in which the data spreads the most.</p>`,
        code: 'import numpy as np\nA = np.array([[2, 2], [2, -1]])\nv = np.array([1.0, 0.0])\nfor _ in range(20):\n    v = A @ v\n    v = v / np.linalg.norm(v)  # direction only\nprint(v)   # ≈ [0.894 0.447]',
        scene: {
          plot: {
            x: [-0.5, 2.5], y: [-0.5, 2], w: 7.2, h: 6,
            xTicks: [0, 1, 2], yTicks: [0, 1, 2],
            items: [
              { id: 'eig', arrow: [[0, 0], [2.4, 1.2]], head: false, color: 'gold', faint: true, label: 'eigenvector (2, 1)', off: [-0.2, 0.15], hidden: true },
              { id: 'v', arrow: [[0, 0], [2, 0]], color: 'orange', label: 'v', thick: 0.08 },
            ],
          },
          flow: [
            { pulse: 'v', say: 'Start anywhere, say along the x-axis.' },
            { move: 'v', to: [1.41, 1.41], say: 'A·v leans anticlockwise, to 45°.' },
            { move: 'v', to: [1.94, 0.49], say: 'Apply again: it swings back, past the target.' },
            { move: 'v', to: [1.64, 1.15], say: 'Each swing is smaller…' },
            { move: 'v', to: [1.79, 0.89], say: '…and after a few more it settles on one direction.' },
            { show: 'eig', say: 'The eigenvector with the biggest |λ|: (2, 1), with λ = 3.' },
            { mark: 'v', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'For a matrix B, B·(1, 1) = (−3, −3). What does that tell you?',
      options: [
        '(1, 1) is not an eigenvector, because the arrow turned around',
        '(1, 1) is an eigenvector with eigenvalue λ = −3',
        '(1, 1) is an eigenvector with eigenvalue λ = 3',
      ],
      answer: 1,
      why: '(−3, −3) = −3·(1, 1): it stays on the same line, flipped and stretched. Flips count, and the flip makes λ negative.',
    },
  },
};
