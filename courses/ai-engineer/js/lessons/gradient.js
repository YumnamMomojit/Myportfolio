// Lessons for ⛰️ Gradient Mountains. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// The loss used in the Roll to the Valley lesson: lowest point at x = 3, slope x − 3.
const bowl = (x) => 0.5 * (x - 3) ** 2 + 1;
const bowlPlot = {
  x: [-2, 8], y: [0, 14], w: 9.5, h: 5.6, grid: 0,
  xTicks: [1, 3, 5, 7], yTicks: [0, 4, 8, 12], xLabel: 'weight x', yLabel: 'loss L',
};

// A slope down to a valley at x = 0, with a pothole near x = 5.7 (used by Momentum Escape).
const bumpy = (x) => 0.1 * x * x - 3 * Math.exp(-((x - 6) ** 2) / 1.5);
const bumpyPlot = {
  x: [-8, 8], y: [0, 6.5], w: 10, h: 5.4, grid: 0,
  xTicks: [-8, -4, 0, 4, 8], yTicks: [0, 2, 4, 6], xLabel: 'weight x', yLabel: 'loss',
};

export default {
  'gd-bowl': {
    steps: [
      {
        title: 'Downhill means against the gradient',
        text: `<p>Training a model means finding the weights that make its <b>loss</b>, a score for how wrong it is, as small as possible. Picture the loss as a landscape, and your model as a ball sitting on it.</p>
          <p>The <b>gradient</b> ∇L is the slope under the ball: how fast the loss rises as you nudge the weight up. Its sign tells you which way is uphill; its size tells you how steep it is.</p>
          <p>So to go down, step <b>against</b> it: <code>x ← x − η·∇L</code>. Here x is the weight, and η (eta) is the <b>learning rate</b>: your step size.</p>`,
        terms: [
          ['Loss L', 'One number for how wrong the model is. Lower is better.'],
          ['Gradient ∇L', 'The slope of the loss. It points uphill, and it is zero at the bottom.'],
          ['Learning rate η', 'How far each step goes, as a multiple of the gradient.'],
        ],
        scene: {
          plot: {
            ...bowlPlot,
            items: [
              { id: 'loss', curve: bowl, color: 'teal', hidden: true },
              { id: 'tan', arrow: [[6.3, 6.2], [7.7, 11.8]], head: false, color: 'orange', label: 'slope', hidden: true },
              { id: 'ball', point: [7, 9], color: 'red', hidden: true },
            ],
          },
          flow: [
            { show: 'loss', say: 'A loss curve: how wrong the model is for each value of a weight x.' },
            { show: 'ball', say: 'Your model starts at x = 7, where the loss is 9.' },
            { show: 'tan', say: 'The <b>gradient</b> is the slope under the ball. Here it is +4.' },
            { pulse: 'tan', say: 'Positive: the loss rises to the right. The gradient points <b>uphill</b>.' },
            { move: ['ball', 'tan'], to: [[1, 3], [[0.3, 4.4], [1.7, 1.6]]], arc: 0.8, say: 'At x = 1 the slope is −2: now uphill is to the left.' },
            { say: 'Either way, a step <b>against</b> the gradient takes you downhill.' },
            { move: ['ball', 'tan'], to: [[3, 1], [[2.3, 1], [3.7, 1]]], arc: 0.4, say: 'At the bottom, x = 3, the slope is 0. Nothing pushes you anywhere.' },
            { mark: 'ball', ok: true, say: 'That is the <b>minimum</b>: the lowest loss.' },
          ],
        },
      },
      {
        title: 'Step by step to the bottom',
        text: `<p>Take the loss <code>L = ½(x − 3)² + 1</code>. Its lowest point is at x = 3, and its slope is <code>∇L = x − 3</code>. Calculus gives you that formula; in real training, PyTorch works it out for you.</p>
          <p>Each step: measure the gradient where you stand, multiply it by η, and subtract. You never see the whole landscape, only the slope under your feet.</p>
          <p>Notice that the steps <b>shrink</b> on their own as you near the bottom, because the slope gets flatter. With η = 0.5 here, each step is exactly half the one before.</p>`,
        code: 'def grad(x):              # slope of ½(x − 3)² + 1\n    return x - 3\n\nx, lr = 7.0, 0.5          # start and learning rate\nfor step in range(4):\n    x = x - lr * grad(x)  # step against the slope\n    print(x)              # 5.0, 4.0, 3.5, 3.25',
        scene: {
          plot: {
            ...bowlPlot,
            items: [
              { id: 'loss', curve: bowl, color: 'teal' },
              { id: 'ball', point: [7, 9], color: 'red', trail: true, label: 'x = 7' },
            ],
          },
          flow: [
            { pulse: 'ball', say: 'Start at x = 7 with η = 0.5. The gradient here is 7 − 3 = 4.' },
            { move: 'ball', to: [5, 3], arc: 0.6, say: 'Step: x ← 7 − 0.5 × 4 = 5. The loss falls from 9 to 3.' },
            { set: 'ball', sub: 'x = 5' },
            { move: 'ball', to: [4, 1.5], arc: 0.4, say: 'The gradient is now 2, so the step halves: x = 4.' },
            { set: 'ball', sub: 'x = 4' },
            { move: 'ball', to: [3.5, 1.125], arc: 0.3, say: 'Then 3.5…' },
            { move: 'ball', to: [3.25, 1.03125], arc: 0.2, say: '…then 3.25. Each step is half the one before.' },
            { set: 'ball', sub: 'x = 3.25' },
            { mark: 'ball', ok: true, say: 'The steps shrink by themselves as the slope flattens out.' },
          ],
        },
      },
      {
        title: 'Not too small, not too big',
        text: `<p>The learning rate is the first knob you tune when training.</p>
          <ul>
            <li><b>Too small</b>: every step is a shuffle. You get there in the end, but it takes many steps, and in real training that means hours of GPU time.</li>
            <li><b>A bit too big</b>: the ball jumps past the bottom and zig-zags across the valley, but it still settles.</li>
            <li><b>Much too big</b>: every jump lands higher than the last. The loss explodes: the run has <b>diverged</b>.</li>
          </ul>
          <p>The sweet spot moves fast without overshooting much. Watch the loss as you train: if it starts climbing, lower η.</p>`,
        scene: {
          plot: {
            ...bowlPlot,
            items: [
              { id: 'loss', curve: bowl, color: 'teal' },
              { id: 'slow', point: [1, 3], color: 'green', trail: true, label: 'η = 0.1', hidden: true },
              { id: 'wild', point: [5, 3], color: 'red', trail: true, label: 'η = 2.4', hidden: true },
            ],
          },
          flow: [
            { show: 'slow', say: 'Too small: η = 0.1, starting at x = 1, 2 away from the bottom.' },
            { move: 'slow', to: [1.2, 2.62], say: 'Each step is a tenth of the slope: 1 → 1.2.' },
            { move: 'slow', to: [1.38, 2.3122] },
            { move: 'slow', to: [1.542, 2.0629], say: 'Three steps cover only a quarter of the way. Far too slow.' },
            { show: 'wild', say: 'Too big: η = 2.4, starting at x = 5, also 2 from the bottom.' },
            { move: 'wild', to: [0.2, 4.92], arc: 1.2, say: 'It leaps right over the valley and lands higher on the far side.' },
            { move: 'wild', to: [6.92, 8.6832], arc: 1.5, say: 'Each leap lands further out, and the loss keeps climbing.' },
            { mark: 'wild', ok: false, say: 'Next stop: x ≈ −2.5, off the chart. It has <b>diverged</b>.' },
            { say: 'The sweet spot is in between: fast, without wild overshoots.' },
          ],
        },
      },
    ],
    check: {
      q: 'Over five training steps your loss reads 2.4, 1.1, 3.0, 9.7, 31.5. What should you try?',
      options: [
        'A bigger learning rate, to get through the bad patch faster',
        'More training steps: the loss will come back down by itself',
        'A smaller learning rate: the steps overshoot, and the overshoots are growing',
      ],
      answer: 2,
      why: 'A loss that jumps up and keeps growing means each step overshoots the valley and lands higher than the last: the run is diverging. Smaller steps fix it.',
    },
  },

  'gd-ravine': {
    steps: [
      {
        title: 'A ravine: steep across, gentle along',
        text: `<p>Real loss landscapes are rarely round bowls. Often they are <b>ravines</b>: a floor that slopes gently one way, between walls that rise steeply the other way.</p>
          <p>Take <code>L = ½a² + 5c²</code>, where <i>a</i> is how far you are along the floor from the lowest point and <i>c</i> is how far across. One unit along adds only ½ to the loss; one unit across adds 5.</p>
          <p>In each direction, the slope is that direction’s <b>curvature</b> k times your distance: k = 1 along, k = 10 across. Every gradient step feels both slopes at once.</p>`,
        terms: [
          ['Curvature k', 'The second derivative: how fast the slope itself changes. Steep walls have a big k. The challenge calls it steepness.'],
          ['Ravine', 'A valley that is steep in one direction and gentle in another.'],
        ],
        scene: {
          plot: {
            x: [-2, 2], y: [0, 8], w: 8, h: 5.4, grid: 0,
            xTicks: [-2, -1, 0, 1, 2], yTicks: [0, 2, 4, 6, 8], xLabel: 'distance from the lowest line', yLabel: 'loss',
            items: [
              { id: 'along', curve: (d) => 0.5 * d * d, color: 'green', label: 'along: ½a²', off: [-0.7, 0], hidden: true },
              { id: 'across', curve: (d) => 5 * d * d, color: 'red', label: 'across: 5c²', hidden: true },
              { id: 'ta', arrow: [[0.5, 0], [1.5, 1]], head: false, color: 'green', hidden: true },
              { id: 'tc', arrow: [[0.8, 3], [1.2, 7]], head: false, color: 'red', hidden: true },
              { id: 'pa', point: [1, 0.5], color: 'green', label: 'slope 1', hidden: true },
              { id: 'pc', point: [1, 5], color: 'red', label: 'slope 10', off: [-1, 0], hidden: true },
            ],
          },
          flow: [
            { show: 'along', say: 'Along the ravine floor, the loss rises gently: ½a².' },
            { show: 'across', say: 'Across it, the walls shoot up: 5c². That is a <b>ravine</b>.' },
            { show: ['pa', 'pc'], say: 'Stand 1 unit from the lowest line: once along, once across.' },
            { show: 'tc', say: 'Across: loss 5 and slope 10. A huge push.' },
            { show: 'ta', say: 'Along: loss ½ and slope 1. A gentle nudge.' },
            { say: 'Slope = k × distance, with curvature k = 10 across and k = 1 along.' },
          ],
        },
      },
      {
        title: 'Each step multiplies the distance',
        text: `<p>Look at one direction, with curvature k and distance c from the floor. The gradient there is k·c, so one step gives:</p>
          <p><code>c ← c − η·k·c = (1 − η·k)·c</code></p>
          <p>Every step <b>multiplies</b> your distance by the same number, (1 − η·k):</p>
          <ul>
            <li>between 0 and 1: you glide in smoothly;</li>
            <li>between −1 and 0: you flip to the other wall, but each bounce is smaller;</li>
            <li>exactly −1: you bounce from wall to wall forever;</li>
            <li>below −1: each bounce is <b>bigger</b>, and you escape.</li>
          </ul>
          <p>It drops below −1 once η passes <b>2 ÷ k</b>. Across our ravine, that is 2 ÷ 10 = 0.2.</p>`,
        code: 'k, lr = 10, 0.25          # curvature across, rate\nc = 0.4\nfor _ in range(4):\n    c = c - lr * k * c    # same as c *= (1 - 2.5)\n    print(round(c, 4))    # -0.6, 0.9, -1.35, 2.025',
        scene: {
          plot: {
            x: [-1.5, 1.5], y: [0, 12], w: 8.4, h: 5.6, grid: 0,
            xTicks: [-1, 0, 1], yTicks: [0, 4, 8, 12], xLabel: 'distance across, c', yLabel: 'loss',
            items: [
              { id: 'wall', curve: (c) => 5 * c * c, color: 'red' },
              { id: 'calm', point: [1, 5], color: 'gold', trail: true, label: 'η = 0.15' },
              { id: 'wild', point: [0.4, 0.8], color: 'red', trail: true, label: 'η = 0.25', hidden: true },
            ],
          },
          flow: [
            { pulse: 'calm', say: 'Across the ravine with η = 0.15: the multiplier is 1 − 0.15 × 10 = −0.5.' },
            { move: 'calm', to: [-0.5, 1.25], arc: 0.6, say: 'c goes from 1 to −0.5: the ball jumps to the other wall…' },
            { move: 'calm', to: [0.25, 0.3125], arc: 0.5, say: '…but each bounce is half the last, so it settles.' },
            { move: 'calm', to: [-0.125, 0.078125], arc: 0.4 },
            { mark: 'calm', ok: true },
            { show: 'wild', say: 'Now η = 0.25: the multiplier is 1 − 2.5 = −1.5.' },
            { move: 'wild', to: [-0.6, 1.8], arc: 0.6, say: 'Each bounce is 1.5 times bigger than the last…' },
            { move: 'wild', to: [0.9, 4.05], arc: 0.8 },
            { move: 'wild', to: [-1.35, 9.1125], arc: 1, say: '…so the ball climbs the walls and escapes. η passed 2 ÷ 10.' },
            { mark: 'wild', ok: false },
          ],
        },
      },
      {
        title: 'The steepest wall sets the speed limit',
        text: `<p>Gradient descent uses <b>one</b> learning rate for every direction, so the steepest direction sets the limit for all of them: η must stay below 2 ÷ (the biggest curvature).</p>
          <p>Here that is 0.2. The gentle floor could take η up to 2, but it is stuck with steps ten times smaller, so the ball zig-zags across while it crawls along.</p>
          <p>The practical rule: pick the biggest η that still settles in the steepest direction. Optimisers such as <b>Adam</b> go further: they track how large each direction’s gradients are and shrink the steps where they are large, so every direction gets a sensible step size.</p>`,
        code: 'import torch\n# one learning rate for every direction:\nopt = torch.optim.SGD(model.parameters(), lr=0.01)\n# a step size per direction, adapted as it trains:\nopt = torch.optim.Adam(model.parameters(), lr=0.001)',
        scene: {
          plot: {
            x: [-1, 8], y: [-1.5, 1.5], w: 9.5, h: 4.5, grid: 0,
            xTicks: [0, 2, 4, 6, 8], yTicks: [-1, 0, 1], xLabel: 'along the floor, a', yLabel: 'across, c',
            items: [
              { id: 'goal', point: [0, 0], icon: '🎯' },
              { id: 'gd', point: [8, 1], color: 'red', trail: true, label: 'one η = 0.18', off: [-0.7, 0] },
              { id: 'adam', point: [8, 1], color: 'gold', trail: true, label: 'own rate each', off: [-0.8, 0], hidden: true },
            ],
          },
          flow: [
            { pulse: 'gd', say: 'One rate for both directions: η = 0.18, just under the 2 ÷ 10 limit.' },
            { move: 'gd', to: [6.56, -0.8], say: 'Across, each step flips the ball and shrinks c by only a fifth.' },
            { move: 'gd', to: [5.3792, 0.64] },
            { move: 'gd', to: [4.410944, -0.512], say: 'Along, each step covers just 18% of the way left.' },
            { move: 'gd', to: [3.61697, 0.4096] },
            { move: 'gd', to: [2.965919, -0.32768], say: 'Zig-zag across, crawl along: the steep wall sets the pace for both.' },
            { show: 'adam', say: 'Now give each direction its own rate: bigger along, smaller across.' },
            { move: 'adam', to: [4, 0.5], say: 'Both distances halve every step, so it heads straight for the bottom.' },
            { move: 'adam', to: [2, 0.25] },
            { move: 'adam', to: [1, 0.125], say: 'That is the idea behind <b>Adam</b>: a step size per direction.' },
          ],
        },
      },
    ],
    check: {
      q: 'A loss has curvature 4 in one direction and 0.5 in another. Above which learning rate does plain gradient descent start to blow up?',
      options: [
        'Above 0.5: the steep direction sets the limit, 2 ÷ 4',
        'Above 4: the gentle direction sets the limit, 2 ÷ 0.5',
        'Above 2.25: halfway between the two limits',
      ],
      answer: 0,
      why: 'Each step multiplies the distance in a direction by (1 − η·k). With k = 4 that falls below −1 once η passes 0.5, whatever the gentle direction would allow.',
    },
  },

  'gd-momentum': {
    steps: [
      {
        title: 'A pothole traps plain gradient descent',
        text: `<p>Real loss landscapes are bumpy. On the way down to the deep valley there can be small dips, or <b>potholes</b>: lower than the ground right around them, but far higher than the true bottom.</p>
          <p>At the bottom of a pothole the ground is flat, so the gradient is zero. Plain gradient descent then takes a step of η × 0 = 0, and again, and again. It only ever feels the slope under its feet, so it has no way to know that a much better valley lies just beyond the rim.</p>`,
        terms: [
          ['Local minimum', 'A pothole: lower than everything near it, but not the lowest point overall.'],
          ['Global minimum', 'The true lowest point of the whole landscape.'],
        ],
        scene: {
          plot: {
            ...bumpyPlot,
            items: [
              { id: 'pit', band: [[4.6, 6.6], [0, 2.2]], color: 'orange', label: 'pothole', hidden: true },
              { id: 'loss', curve: bumpy, color: 'teal' },
              { id: 'goal', point: [0, 0.45], icon: '⛳', label: 'true valley', hidden: true },
              { id: 'gd', point: [8, 6.19], color: 'red', trail: true, label: 'plain GD', off: [-0.6, 0] },
            ],
          },
          flow: [
            { pulse: 'gd', say: 'Plain gradient descent, η = 0.5, starts high on the slope at x = 8.' },
            { move: 'gd', to: [6.922, 3.089], say: 'The slope is steep, so the first step is big.' },
            { move: 'gd', to: [5.184, 0.763], say: 'It drops into a small dip on the way down…' },
            { move: 'gd', to: [5.712, 0.424], say: '…and settles at its bottom, x ≈ 5.7.' },
            { show: 'pit', say: 'This is a <b>pothole</b>. At its bottom, the slope is zero.' },
            { pulse: 'gd', say: 'Zero gradient means a zero step: η × 0 = 0. The ball stays put.' },
            { show: 'goal', say: 'Yet the true valley at x = 0 is much lower.' },
            { mark: 'gd', ok: false, say: 'Plain gradient descent is stuck in a <b>local minimum</b>.' },
          ],
        },
      },
      {
        title: 'Momentum: steps that remember',
        text: `<p><b>Momentum</b> gives the ball a memory. It keeps a <b>velocity</b> v and updates it every step:</p>
          <p><code>v ← β·v − η·∇L</code><br><code>x ← x + v</code></p>
          <p>The new velocity is the old one shrunk by β (beta, between 0 and 1), plus the usual downhill push. With β = 0 the memory is wiped every time, and you are back to plain gradient descent.</p>
          <p>On a steady slope the steps keep growing, up to 1 ÷ (1 − β) times a plain step: 2× for β = 0.5, 5× for β = 0.8, 10× for β = 0.9.</p>`,
        terms: [
          ['Velocity v', 'The step momentum actually takes. It starts at 0.'],
          ['β (momentum)', 'How much of the last velocity survives each step.'],
        ],
        scene: {
          plot: {
            x: [0, 6], y: [0, 3], w: 8, h: 5, grid: 0,
            xTicks: [1, 2, 3, 4, 5], yTicks: [0, 1, 2, 3], xLabel: 'step number', yLabel: 'step size |v|',
            items: [
              { id: 'v1', bar: [1, 0.5], color: 'gold', label: '0.5', hidden: true },
              { id: 'v2', bar: [2, 0.9], color: 'gold', label: '0.9', hidden: true },
              { id: 'v3', bar: [3, 1.22], color: 'gold', label: '1.22', hidden: true },
              { id: 'v4', bar: [4, 1.476], color: 'gold', label: '1.48', hidden: true },
              { id: 'v5', bar: [5, 1.6808], color: 'gold', label: '1.68', hidden: true },
              { id: 'lim', arrow: [[0, 2.5], [6, 2.5]], head: false, faint: true, color: 'red', label: 'limit: 2.5', off: [-4.2, 0.3], hidden: true },
            ],
          },
          flow: [
            { say: 'A steady slope: the gradient is 1 everywhere. Take η = 0.5 and β = 0.8.' },
            { show: 'v1', say: 'Step 1: v = 0.8 × 0 − 0.5 × 1 = −0.5. Just a plain step.' },
            { show: 'v2', say: 'Step 2: v = 0.8 × (−0.5) − 0.5 = −0.9.' },
            { show: 'v3', say: 'Step 3: 0.8 × (−0.9) − 0.5 = −1.22. Each step adds speed…' },
            { show: 'v4' },
            { show: 'v5', say: '…and the steps keep growing: 1.48, then 1.68…' },
            { show: 'lim', say: '…towards 0.5 ÷ (1 − 0.8) = 2.5: five times a plain step.' },
            { say: 'With β = 0 the memory is wiped, and every step stays at 0.5.' },
          ],
        },
      },
      {
        title: 'Momentum rolls through the pothole',
        text: `<p>Same landscape, same start, same η = 0.5, now with momentum β = 0.7.</p>
          <p>On the steep slope the velocity builds up. In the pothole the gradient is zero or even pushes back, but the speed the ball has gathered carries it across and over the far rim. Beyond the rim the slope helps again, and it rolls on down to the true valley.</p>
          <p>It swings a little past the bottom, to about x = −1.3, then settles. Plain gradient descent never got past x ≈ 5.7.</p>`,
        code: 'lr, beta = 0.5, 0.7\nx, v = 8.0, 0.0                   # start at rest\nfor step in range(30):\n    v = beta * v - lr * grad(x)   # keep some speed\n    x = x + v',
        scene: {
          plot: {
            ...bumpyPlot,
            items: [
              { id: 'loss', curve: bumpy, color: 'teal' },
              { id: 'ghost', point: [5.697, 0.424], color: 'red', faint: true, label: 'plain GD' },
              { id: 'mom', point: [8, 6.19], color: 'gold', trail: true, label: 'β = 0.7', off: [-0.6, 0] },
            ],
          },
          flow: [
            { move: 'mom', to: [6.922, 3.089], say: 'Same start and η = 0.5, now with momentum β = 0.7.' },
            { move: 'mom', to: [4.429, 1.383], say: 'Its velocity carries it through the pothole and up the far rim…' },
            { move: 'mom', to: [2.847, 0.807], say: '…and over the top, where plain gradient descent never got.' },
            { move: 'mom', to: [1.464, 0.214], say: 'Now the slope helps again.' },
            { move: 'mom', to: [0.349, 0.012] },
            { move: 'mom', to: [-0.466, 0.022], say: 'It rolls a little past the bottom…' },
            { move: 'mom', to: [-0.99, 0.098] },
            { move: 'mom', to: [-1.258, 0.158] },
            { move: 'mom', to: [-1.32, 0.174], say: '…turns at x ≈ −1.3, and settles back into the true valley.' },
            { mark: 'mom', ok: true },
          ],
        },
      },
      {
        title: 'Too much momentum overshoots',
        text: `<p>Momentum has a cost: a heavy ball doesn’t stop where the slope does. With β close to 1 the velocity hardly fades, so the ball <b>overshoots</b> the valley, climbs the far side, rolls back past the bottom, and swings to and fro.</p>
          <p>Here, with η = 0.5, β = 0.7 stays within 0.1 of the bottom after 24 steps. β = 0.95 swings out to x ≈ −7.4, rolls all the way back past the pothole to x ≈ 6.7, and needs about 160. On a map with edges, one big swing can carry the ball right off.</p>
          <p>Tune η and β together: enough momentum to clear the potholes, not so much that you can’t stop.</p>`,
        scene: {
          plot: {
            ...bumpyPlot,
            items: [
              { id: 'loss', curve: bumpy, color: 'teal' },
              { id: 'heavy', point: [8, 6.19], color: 'red', trail: true, label: 'β = 0.95', off: [-0.6, 0] },
            ],
          },
          flow: [
            { move: 'heavy', to: [6.922, 3.089], say: 'Same start and η = 0.5, but β = 0.95: the velocity barely fades.' },
            { move: 'heavy', to: [4.16, 1.417] },
            { move: 'heavy', to: [1.504, 0.226], say: 'It clears the pothole easily…' },
            { move: 'heavy', to: [-1.169, 0.137], say: '…and races straight past the true valley.' },
            { move: 'heavy', to: [-3.592, 1.29] },
            { move: 'heavy', to: [-5.534, 3.062], say: 'It keeps climbing the far slope…' },
            { move: 'heavy', to: [-6.826, 4.659] },
            { move: 'heavy', to: [-7.37, 5.432], say: '…all the way to x ≈ −7.4 before it turns back.' },
            { say: 'Then it rolls back past the pothole to x ≈ 6.7. About 160 steps to settle.' },
            { mark: 'heavy', ok: false, say: 'Too much momentum: big overshoots, wasted steps. β = 0.7 needed 24.' },
          ],
        },
      },
    ],
    check: {
      q: 'With momentum β = 0.6 and η = 0.1, your velocity is −2 when you reach the flat bottom of a pothole (gradient 0). What is the next velocity?',
      options: [
        '0: the gradient is zero, so the ball stops',
        '−1.2: the old velocity, shrunk by β, keeps the ball moving',
        '−2: velocity never changes when the gradient is zero',
      ],
      answer: 1,
      why: 'v ← β·v − η·∇L = 0.6 × (−2) − 0.1 × 0 = −1.2. The remembered velocity keeps the ball rolling where plain gradient descent would stop.',
    },
  },
};
