// Lessons for 🧠 Neuron City. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'nn-neuron': {
    steps: [
      {
        title: 'A neuron weighs its inputs',
        text: `<p>An artificial <b>neuron</b> is a tiny voting machine. Each input <b>x</b> is a number, here 1 for yes and 0 for no. Each input has a <b>weight w</b> that says how much it counts. A negative weight votes <i>against</i>.</p>
          <p>The neuron multiplies each input by its weight, adds them up, then adds a <b>bias b</b>. If the total is above zero it <b>fires</b> (outputs 1); otherwise it outputs 0:</p>
          <p><code>out = [w₁x₁ + w₂x₂ + b > 0]</code></p>
          <p>The square brackets mean “1 if this is true, else 0”.</p>`,
        terms: [
          ['Weight', 'How much one input counts. Bigger is louder; negative votes against firing.'],
          ['Bias', 'A head start (positive) or handicap (negative) added before the decision.'],
          ['Fires', 'Outputs 1, because the total came out above zero.'],
        ],
        example: '<p>Fly a kite only when it is windy and not raining: <code>w₁ = +1.5</code> (windy), <code>w₂ = −1</code> (raining), <code>b = −1</code>. Windy and dry: 1.5 + 0 − 1 = 0.5 > 0, so out = 1. Windy and raining: 1.5 − 1 − 1 = −0.5, so out = 0.</p>',
        scene: {
          nodes: [
            { id: 'x1', label: 'x₁: windy', sub: '1', icon: '🌬️', color: 'white', at: [-5, 1.7], w: 2.6 },
            { id: 'x2', label: 'x₂: raining', sub: '0', icon: '🌧️', color: 'white', at: [-5, -1.9], w: 2.6 },
            { id: 'n', label: 'Neuron', sub: 'bias b = −1', icon: '🧠', color: 'gold', at: [0, 0], w: 3.6 },
            { id: 'out', label: 'Fly the kite?', sub: '?', icon: '🪁', color: 'green', at: [4.7, 0], w: 2.8 },
          ],
          links: [
            { from: 'x1', to: 'n', label: 'w₁ = +1.5' },
            { from: 'x2', to: 'n', label: 'w₂ = −1' },
            { from: 'n', to: 'out' },
          ],
          flow: [
            { pulse: ['x1', 'x2'], say: 'Two inputs, 1 for yes and 0 for no: windy? raining?' },
            { from: 'x1', to: 'n', token: '+1.5', say: 'Windy (1) × weight +1.5 = +1.5.' },
            { from: 'x2', to: 'n', token: '0', say: 'Not raining (0) × weight −1 = 0.' },
            { set: 'n', sub: '1.5 + 0 − 1 = 0.5', say: 'Add them, then add the bias −1: the total is 0.5.' },
            { from: 'n', to: 'out', token: '1', say: '0.5 is above zero, so the neuron <b>fires</b>: out = 1.' },
            { set: 'out', sub: '1: yes!' },
            { set: 'x2', sub: '1', say: 'Now it rains: x₂ = 1, and its negative weight votes against.' },
            { set: 'n', sub: '1.5 − 1 − 1 = −0.5', say: 'The total drops to −0.5. Not above zero…' },
            { set: 'out', sub: '0: stay home', say: '…so out = 0. Weights decide which inputs matter, and which way.' },
          ],
        },
      },
      {
        title: 'One neuron draws one straight line',
        text: `<p>Draw every possible input as a point. Two inputs that are each 0 or 1 give just four points: the corners (0,0), (0,1), (1,0) and (1,1).</p>
          <p>The inputs where the total <code>w₁x₁ + w₂x₂ + b</code> is exactly 0 form a <b>straight line</b>: the <b>decision boundary</b>. On one side the total is positive and the neuron fires. On the other side it outputs 0.</p>
          <p>The <b>weights</b> set the line’s tilt. The <b>bias</b> slides it along without turning it. Tuning a neuron means placing this one line so the right corners land on the firing side.</p>`,
        terms: [['Decision boundary', 'The line where the total is exactly 0. It splits the inputs that fire from those that don’t.']],
        scene: {
          plot: {
            x: [-0.5, 1.5], y: [-0.5, 1.5], at: [-2.6, 0], w: 6, h: 5.6, grid: 0.5,
            xTicks: [0, 1], yTicks: [0, 1], xLabel: 'x₁: windy', yLabel: 'x₂: raining',
            items: [
              { id: 'c00', point: [0, 0], color: 'teal', label: '(0,0)', off: [0, -0.98] },
              { id: 'c10', point: [1, 0], color: 'teal', label: '(1,0)', off: [0, -0.98] },
              { id: 'c01', point: [0, 1], color: 'teal', label: '(0,1)' },
              { id: 'c11', point: [1, 1], color: 'teal', label: '(1,1)' },
              { id: 'line', arrow: [[1 / 3, -0.5], [1.5, 1.25]], head: false, color: 'orange', hidden: true },
            ],
          },
          nodes: [
            { id: 'eq', label: 'total = 1.5x₁ − x₂ + b', sub: 'b = −1', color: 'gold', at: [3.9, 1.1], w: 4.6 },
            { id: 'rule', label: 'fires where total > 0', color: 'green', at: [3.9, -1.0], w: 4.6 },
          ],
          flow: [
            { pulse: ['c00', 'c01', 'c10', 'c11'], say: 'Every possible input is a point. With 0/1 inputs, there are four corners.' },
            { show: 'line', say: 'Along this line, the kite neuron’s total is exactly 0.' },
            { set: 'c10', sub: '(1,0): fires', say: 'Below it the total is positive. Only (1,0), windy and dry, lands there.' },
            { pulse: ['c00', 'c01', 'c11'], say: 'Above it the total is negative, so these three output 0.' },
            { set: 'eq', sub: 'b = +0.25', say: 'Now raise the bias from −1 to +0.25…' },
            { move: 'line', to: [[-0.5, -0.5], [5 / 6, 1.5]], say: '…and the line slides over, keeping exactly the same tilt.' },
            { set: 'c00', sub: '(0,0): fires', say: 'Now (0,0) and (1,1) fire too. Only (0,1) stays at 0.' },
            { set: 'c11', sub: '(1,1): fires' },
            { say: 'Weights set the tilt, the bias slides it. One neuron, one straight line.' },
          ],
        },
      },
      {
        title: 'Separable gates, and the one that isn’t',
        text: `<p>A logic <b>gate</b> says which corners should output 1. If one straight line can put every 1-corner on one side and every 0-corner on the other, the gate is <b>linearly separable</b>, and one neuron can compute it. AND, OR and NAND all are.</p>
          <p><b>XOR</b> (“exactly one input is 1”) is not. Its 1-corners, (0,1) and (1,0), sit on the opposite diagonal from its 0-corners. No straight line splits them, whatever the weights.</p>`,
        example: '<p>Check with one inequality per corner. Firing at (0,1) and (1,0) needs <code>w₂ + b > 0</code> and <code>w₁ + b > 0</code>; added: <code>w₁ + w₂ + 2b > 0</code>. Staying quiet at (0,0) and (1,1) needs <code>b ≤ 0</code> and <code>w₁ + w₂ + b ≤ 0</code>; added: <code>w₁ + w₂ + 2b ≤ 0</code>. Both can’t be true.</p>',
        scene: {
          plot: {
            x: [-0.5, 1.5], y: [-0.5, 1.5], w: 7, h: 5.6, grid: 0.5,
            xTicks: [0, 1], yTicks: [0, 1], xLabel: 'x₁', yLabel: 'x₂',
            items: [
              { id: 'p00', point: [0, 0], color: 'grey', label: '(0,0): 0', off: [0, -0.98] },
              { id: 'p10', point: [1, 0], color: 'gold', size: 0.5, label: '(1,0): 1', off: [0, -1.05] },
              { id: 'p01', point: [0, 1], color: 'gold', size: 0.5, label: '(0,1): 1' },
              { id: 'p11', point: [1, 1], color: 'grey', label: '(1,1): 0' },
              { id: 'l1', arrow: [[-0.5, 1], [1, -0.5]], head: false, color: 'orange', hidden: true },
              { id: 'l2', arrow: [[0, 1.5], [1.5, 0]], head: false, color: 'orange', hidden: true },
            ],
          },
          flow: [
            { pulse: ['p01', 'p10'], say: 'XOR fires when <b>exactly one</b> input is 1: the two gold corners.' },
            { show: 'l1', say: 'Try a line. (0,0) is cut off, but (1,1) sits with the gold corners.' },
            { move: 'l1', to: [[0, 1.5], [1.5, 0]], say: 'Slide it up: (1,1) is cut off, but now (0,0) is on the gold side.' },
            { move: 'l1', to: [[0.5, -0.5], [0.5, 1.5]], say: 'Stand it upright: each side gets one gold corner. Still wrong.' },
            { say: 'The gold corners are diagonal opposites. <b>No single straight line</b> separates them.' },
            { move: 'l1', to: [[-0.5, 1], [1, -0.5]], say: 'But two lines can: fire only in the strip between them.' },
            { show: 'l2' },
            { say: 'Two lines need two neurons: a <b>hidden layer</b>. That comes in the XOR level.' },
          ],
        },
      },
    ],
    check: {
      q: 'A neuron must output 1 for (0,0) and (1,1), and 0 for (0,1) and (1,0): “both inputs agree”. Can one neuron, with the right weights and bias, do it?',
      options: [
        'Yes, with a large enough positive bias',
        'Yes, if both weights are negative',
        'No: its 1-corners sit on opposite diagonals, so no single straight line separates them',
      ],
      answer: 2,
      why: 'This gate (XNOR) is XOR flipped. One neuron draws one straight line, and no line puts (0,0) and (1,1) on one side with (0,1) and (1,0) on the other. It needs a hidden layer.',
    },
  },

  'nn-loop': {
    steps: [
      {
        title: 'Learning is practice with feedback',
        text: `<p>A network learns the way a bowler learns at the nets: <b>try, measure, fix, repeat</b>.</p>
          <p>The training data is split into small <b>batches</b>, like overs of six balls. For every batch, the same five beats happen in the same order:</p>
          <ol>
            <li><b>Wipe the board</b>: clear the gradients left over from the last batch.</li>
            <li><b>Forward pass</b>: the model makes its predictions.</li>
            <li><b>Loss</b>: one number for how far off they were.</li>
            <li><b>Backward pass</b>: work out each weight’s gradient.</li>
            <li><b>Optimiser step</b>: nudge every weight to do better.</li>
          </ol>`,
        terms: [
          ['Batch', 'A small group of examples the model learns from in one go, e.g. 32 photos.'],
          ['Gradient', 'For one weight: which way, and how strongly, to change it to lower the loss.'],
          ['Epoch', 'One full pass through all the training data, batch after batch.'],
        ],
        scene: {
          nodes: [
            { id: 'clear', label: 'Wipe the board', sub: 'clear old gradients', icon: '🧽', color: 'white', at: [0, 3], w: 3.2 },
            { id: 'fwd', label: 'Bowl the over', sub: 'forward pass', icon: '🏏', color: 'teal', at: [4.3, 0.9], w: 3 },
            { id: 'loss', label: 'Measure misses', sub: 'the loss', icon: '📏', color: 'orange', at: [2.7, -2.6], w: 3.2 },
            { id: 'back', label: 'Find each fix', sub: 'backward pass', icon: '🧮', color: 'gold', at: [-2.7, -2.6], w: 3 },
            { id: 'step', label: 'Adjust', sub: 'optimiser step', icon: '🔧', color: 'green', at: [-4.3, 0.9], w: 3 },
            { id: 'batch', label: 'Net session', sub: 'over 1', icon: '🎯', color: 'blue', at: [0, 0], w: 2.6 },
          ],
          links: [
            { from: 'clear', to: 'fwd', bend: -0.25 },
            { from: 'fwd', to: 'loss', bend: -0.25 },
            { from: 'loss', to: 'back', bend: -0.25 },
            { from: 'back', to: 'step', bend: -0.25 },
            { from: 'step', to: 'clear', bend: -0.25 },
          ],
          flow: [
            { pulse: 'clear', say: 'Before each over, the coach wipes the old notes off the board.' },
            { from: 'clear', to: 'fwd', token: '🧽', say: 'The bowler bowls six balls: the model makes its predictions.' },
            { from: 'fwd', to: 'loss', token: '🏏', say: 'The coach measures how far each ball missed: the <b>loss</b>.' },
            { from: 'loss', to: 'back', token: '📏', say: 'Then works out what to change in the action: the <b>gradients</b>.' },
            { from: 'back', to: 'step', token: '📝', say: 'The bowler makes small changes: the optimiser updates the weights.' },
            { from: 'step', to: 'clear', token: '🔁', say: 'A clean board, and the next over begins.' },
            { set: 'batch', sub: 'over 2' },
            { from: 'clear', to: 'fwd', token: '▶', say: 'Thousands of batches later, the misses are small.' },
          ],
        },
      },
      {
        title: 'Each beat needs the one before',
        text: `<p>The order is not a habit to memorise. Each beat <b>uses the result</b> of the one before it:</p>
          <ul>
            <li>No loss without <b>predictions</b> to score.</li>
            <li>No gradients without a <b>loss</b> to trace back from.</li>
            <li>No update without <b>gradients</b> to follow.</li>
          </ul>
          <p>The optimiser step is gradient descent (or a smarter cousin such as Adam): each weight moves a little <b>against</b> its gradient, <code>w ← w − η × gradient</code>, where η (eta) is the learning rate.</p>
          <p>Here it is in PyTorch, with names of our own:</p>`,
        code: 'for images, labels in train_batches:\n    opt.zero_grad()                 # 1 wipe\n    guesses = net(images)           # 2 forward\n    cost = criterion(guesses, labels)  # 3 loss\n    cost.backward()                 # 4 gradients\n    opt.step()                      # 5 update',
        scene: {
          nodes: [
            { id: 'batch', label: 'Batch', sub: 'inputs + targets', icon: '📦', color: 'white', at: [-5.2, 1.4] },
            { id: 'net', label: 'Network', sub: 'weights w', icon: '🧠', color: 'gold', at: [-1.7, 1.4] },
            { id: 'pred', label: 'Predictions', icon: '💭', color: 'teal', at: [1.8, 1.4], w: 2.7 },
            { id: 'cost', label: 'Loss', sub: 'one number', icon: '⚖️', color: 'orange', at: [5.2, 1.4] },
            { id: 'grads', label: 'Gradients', sub: 'one per weight', icon: '🧮', color: 'red', at: [3.5, -1.8], w: 2.8 },
            { id: 'opt', label: 'Optimiser', sub: 'w ← w − η × grad', icon: '🔧', color: 'green', at: [-1.7, -1.8], w: 3.2 },
          ],
          links: [
            { from: 'batch', to: 'net' },
            { from: 'net', to: 'pred' },
            { from: 'pred', to: 'cost' },
            { from: 'cost', to: 'grads' },
            { from: 'grads', to: 'opt' },
            { from: 'opt', to: 'net' },
          ],
          flow: [
            { from: 'batch', to: 'net', token: '📦', say: 'A batch of inputs goes into the network…' },
            { from: 'net', to: 'pred', token: '💭', say: '…and the <b>forward pass</b> turns them into predictions.' },
            { from: 'pred', to: 'cost', token: '⚖️', say: 'The <b>loss</b> compares predictions with targets, so it needs predictions first.' },
            { from: 'cost', to: 'grads', token: '↩', color: 'red', say: 'The <b>backward pass</b> starts from the loss and finds every weight’s gradient.' },
            { from: 'grads', to: 'opt', token: '🧮', say: 'The optimiser needs those gradients to know which way to move.' },
            { from: 'opt', to: 'net', token: '🔧', say: 'It nudges every weight a little. Then the next batch arrives.' },
            { set: 'net', sub: 'weights: updated' },
          ],
        },
      },
      {
        title: 'Why the loop starts by wiping',
        text: `<p>In PyTorch, <code>backward()</code> <b>adds</b> each new gradient to whatever is already stored in a weight’s <code>.grad</code>. It never replaces it.</p>
          <p>Forget <code>zero_grad()</code> and batch 3 is steered by the gradients of batches 1, 2 and 3 added together. The steps grow, they follow old batches instead of this one, and the loss jumps about or blows up.</p>
          <p>The clearing just has to happen between the last update and the next backward pass. The top of the loop is the standard spot. (Adding up on purpose has a name, <b>gradient accumulation</b>: a trick for big batches on a small GPU.)</p>`,
        code: 'import torch\nw = torch.tensor(2.0, requires_grad=True)\nfor _ in range(3):\n    (w * 5).backward()   # the slope of 5w is 5\n    print(w.grad)        # 5, then 10, then 15\n# add w.grad = None at the top of the loop: 5 every time',
        scene: {
          plot: {
            x: [0, 4], y: [0, 10], w: 8.4, h: 5.2, grid: 0,
            xTicks: [[1, 'batch 1'], [2, 'batch 2'], [3, 'batch 3']], yTicks: [0, 5, 10], yLabel: 'gradient used',
            items: [
              { id: 'g1', bar: [0.8, 3], width: 0.32, color: 'teal', label: '3', hidden: true },
              { id: 'g2', bar: [1.8, 2], width: 0.32, color: 'teal', label: '2', hidden: true },
              { id: 'g3', bar: [2.8, 4], width: 0.32, color: 'teal', label: '4', hidden: true },
              { id: 'a1', bar: [1.2, 3], width: 0.32, color: 'red', label: '3', hidden: true },
              { id: 'a2', bar: [2.2, 2], width: 0.32, color: 'red', label: '2', hidden: true },
              { id: 'a3', bar: [3.2, 4], width: 0.32, color: 'red', label: '4', hidden: true },
            ],
          },
          flow: [
            { show: ['g1', 'g2', 'g3'], say: 'Three batches give one weight three fresh gradients: 3, then 2, then 4.' },
            { pulse: ['g1', 'g2', 'g3'], say: 'Wiped every batch, each step uses just its own batch’s gradient.' },
            { show: 'a1', say: 'Now forget to wipe (red bars). Batch 1 is the same: 3.' },
            { show: 'a2', say: 'Batch 2’s gradient of 2 is <b>added</b> to the leftover 3…' },
            { move: 'a2', to: 5 },
            { set: 'a2', sub: '5', say: '…so the step uses 5, not 2.' },
            { show: 'a3' },
            { move: 'a3', to: 9 },
            { set: 'a3', sub: '9', say: 'Batch 3 uses 3 + 2 + 4 = 9. Steps grow and follow stale batches.' },
            { say: 'So every batch starts by setting the gradients back to <b>zero</b>.' },
          ],
        },
      },
    ],
    check: {
      q: 'A teammate’s loop does, for each batch: predict, compute the loss, run the backward pass, take an optimiser step. The loss falls at first, then swings wildly and blows up. What is the most likely fix?',
      options: [
        'Clear the gradients at the start of each batch: they are piling up',
        'Take the optimiser step before computing the loss',
        'Compute the loss twice per batch to double-check it',
      ],
      answer: 0,
      why: 'PyTorch adds new gradients to the stored ones. Without clearing them, every step uses the sum of all past batches’ gradients, so the steps keep growing.',
    },
  },

  'nn-xor': {
    steps: [
      {
        title: 'Two lines need a hidden layer',
        text: `<p>One neuron draws one line, and XOR needs two. So put <b>two neurons side by side</b> in a <b>hidden layer</b>, and feed their outputs into a third neuron.</p>
          <p>Read XOR as “at least one input is on, <b>but not both</b>”. Hidden neuron h₁ can learn “at least one?”, and h₂ can learn “both?”. The output neuron fires when h₁ says yes and h₂ says no.</p>
          <p>Computing an answer layer by layer, from the inputs to the output, is the <b>forward pass</b>.</p>`,
        terms: [
          ['Hidden layer', 'Neurons between the inputs and the output. You never see their values directly.'],
          ['Activation', 'The function a neuron applies to its total. Trainable networks use smooth ones such as tanh, sigmoid or ReLU instead of a hard 0/1 step.'],
        ],
        scene: {
          zones: [{ label: 'hidden layer', at: [-0.8, 0], w: 4.4, h: 5.2, color: 'gold' }],
          nodes: [
            { id: 'x1', label: 'x₁', sub: '0', color: 'white', at: [-5.4, 1.6], w: 2 },
            { id: 'x2', label: 'x₂', sub: '1', color: 'white', at: [-5.4, -1.6], w: 2 },
            { id: 'h1', label: 'h₁: at least one?', sub: '?', color: 'gold', at: [-0.8, 1.6], w: 3.6 },
            { id: 'h2', label: 'h₂: both?', sub: '?', color: 'gold', at: [-0.8, -1.6], w: 3.6 },
            { id: 'out', label: 'out: h₁ but not h₂', sub: '?', color: 'teal', at: [4.2, 0], w: 3.8 },
          ],
          links: [
            { from: 'x1', to: 'h1' }, { from: 'x1', to: 'h2' },
            { from: 'x2', to: 'h1' }, { from: 'x2', to: 'h2' },
            { from: 'h1', to: 'out' }, { from: 'h2', to: 'out' },
          ],
          flow: [
            { pulse: ['x1', 'x2'], say: 'Input (0,1): exactly one input is on, so XOR should answer 1.' },
            { from: 'x2', to: 'h1', token: '1', say: '<b>Forward pass</b>: each hidden neuron weighs both inputs.' },
            { from: 'x2', to: 'h2', token: '1' },
            { set: 'h1', sub: 'yes → 1', say: 'h₁ asks “is at least one on?” Yes.' },
            { set: 'h2', sub: 'no → 0', say: 'h₂ asks “are both on?” No.' },
            { from: 'h1', to: 'out', token: '1', say: 'The output fires when h₁ says yes and h₂ says no…' },
            { set: 'out', sub: '1', say: '…so the answer is 1. For (1,1) both say yes, and out stays 0.' },
            { mark: 'out', ok: true },
          ],
        },
      },
      {
        title: 'Backpropagation: blame flows backwards',
        text: `<p>The weights start random, so the first answers are poor. To improve, each weight needs to know: if I change a little, does the loss go up or down, and how fast? That is its <b>gradient</b>.</p>
          <p><b>Backpropagation</b> finds every gradient in one sweep backwards. At the output, the error is simply answer − target. Each layer then passes the blame back: a weight’s gradient = the error arriving at its neuron × how steeply that neuron’s activation responds × the input on that weight.</p>
          <p>Then every weight takes a small step <b>downhill</b>. Forward, backward, update: the training loop again.</p>`,
        terms: [['Backpropagation', 'The chain rule from calculus, applied layer by layer from the output back to the inputs.']],
        scene: {
          nodes: [
            { id: 'x1', label: 'x₁ = 1', color: 'white', at: [-5.4, 1.6], w: 2 },
            { id: 'x2', label: 'x₂ = 1', color: 'white', at: [-5.4, -1.6], w: 2 },
            { id: 'h1', label: 'h₁', sub: 'hidden', color: 'gold', at: [-1.5, 1.6] },
            { id: 'h2', label: 'h₂', sub: 'hidden', color: 'gold', at: [-1.5, -1.6] },
            { id: 'out', label: 'out', sub: '0.70', color: 'teal', at: [2.3, 0] },
            { id: 'tgt', label: 'target', sub: '0', icon: '🎯', color: 'white', at: [5.6, 0], w: 2.2 },
          ],
          links: [
            { from: 'x1', to: 'h1' }, { from: 'x1', to: 'h2' },
            { from: 'x2', to: 'h1' }, { from: 'x2', to: 'h2' },
            { from: 'h1', to: 'out' }, { from: 'h2', to: 'out' },
            { from: 'out', to: 'tgt' },
          ],
          flow: [
            { from: 'x1', to: 'h1', token: '1', say: 'Forward: (1,1) goes in. XOR says the answer should be 0.' },
            { from: 'h1', to: 'out', token: '→' },
            { from: 'out', to: 'tgt', token: '0.70', say: 'Say the untrained network answers 0.70: an error of 0.70.' },
            { from: 'tgt', to: 'out', token: 'error', color: 'red', say: '<b>Backward</b>: the error starts at the output…' },
            { from: 'out', to: 'h1', token: '↩', color: 'red', say: '…and travels back along each weight, scaled by that weight.' },
            { from: 'out', to: 'h2', token: '↩', color: 'red' },
            { from: 'h1', to: 'x1', token: '↩', color: 'red', say: 'Hidden neurons pass their share back to the first-layer weights.' },
            { set: 'out', sub: 'a bit lower', say: 'Every weight steps a little downhill, so next time the answer is closer to 0.' },
          ],
        },
      },
      {
        title: 'When training gets stuck',
        text: `<p>Training starts from <b>random weights</b>, and some starts are unlucky. For XOR the loss often drops, then goes flat near <b>0.35</b>: two corners are right and two are stuck at 0.5. That costs (0 + 0 + 0.69 + 0.69) ÷ 4 ≈ 0.35, and the gradients there are almost zero, so more epochs barely help.</p>
          <p>Ways out:</p>
          <ul>
            <li><b>Re-initialise</b>: new random weights, a new start.</li>
            <li>Change the <b>activation</b>. A <b>ReLU</b> outputs 0 for any negative total and then passes back no gradient. If that happens for every input, the neuron is <b>dead</b> and never learns. tanh and sigmoid always pass back a little.</li>
            <li>Change the <b>learning rate</b>: too small crawls, too large bounces.</li>
          </ul>`,
        terms: [['Loss 0.69', 'The loss of a 50/50 guess (ln 2). Stuck at 0.69 means nothing has been learned yet.']],
        scene: {
          plot: {
            x: [0, 1000], y: [0, 0.8], w: 9, h: 5.4, grid: 0,
            xTicks: [0, 250, 500, 750, 1000], yTicks: [0, [0.35, '0.35'], [0.69, '0.69']], xLabel: 'epochs', yLabel: 'loss',
            items: [
              { id: 'goal', band: [[0, 1000], [0, 0.05]], color: 'green', label: 'goal: under 0.05', hidden: true },
              { id: 'stuck', curve: (t) => 0.347 + 0.346 * Math.exp(-t / 120), color: 'red', label: 'stuck near 0.35', off: [-1.3, 0.05], hidden: true },
              { id: 'p', point: [500, 0.352], color: 'red', trail: true, hidden: true },
              { id: 'good', curve: (t) => 0.02 + 0.67 / (1 + Math.exp((t - 300) / 60)), color: 'teal', label: 'new start', off: [-1.1, 0.15], hidden: true },
            ],
          },
          flow: [
            { show: 'goal', say: 'The goal: push the loss under 0.05.' },
            { show: 'stuck', say: 'An unlucky start: the loss falls from 0.69, then goes flat near 0.35.' },
            { show: 'p', say: 'Two corners are right, two are stuck at 0.5. The gradients here are tiny.' },
            { move: 'p', to: [1000, 0.347], dur: 1.6, say: 'Train for longer and it barely moves: this run is stuck.' },
            { show: 'good', say: '<b>Re-initialise</b>: fresh random weights, the same training…' },
            { mark: 'good', ok: true, say: '…and this start slides right through the goal.' },
            { say: 'Also worth a try: another activation, or another learning rate.' },
          ],
        },
      },
    ],
    check: {
      q: 'A 2-2-1 network with ReLU hidden neurons has sat at the same loss for 2,000 epochs. One hidden neuron outputs 0 for all four inputs. What is the most likely cause?',
      options: [
        'The learning rate is too small: just train for longer',
        'That ReLU neuron is dead: its total is negative for every input, so it gets no gradient',
        'The output neuron needs a larger bias',
      ],
      answer: 1,
      why: 'A ReLU that outputs 0 for every input also passes back zero gradient, so its weights never change. Re-initialise or switch to tanh or sigmoid.',
    },
  },

  'nn-conv': {
    steps: [
      {
        title: 'A kernel slides over the image',
        text: `<p>To a computer, a greyscale image is a grid of numbers: 0 for black up to 255 for white (here 0 to 9, to keep the sums small).</p>
          <p>A <b>kernel</b> is a small grid of <b>weights</b>, usually 3×3. Lay it over a 3×3 patch, multiply each pixel by the weight on top of it, and add up the nine products. That one number goes into the output.</p>
          <p>Then <b>slide</b> the kernel one pixel along and repeat, row after row. The grid of results is a <b>feature map</b>. With no padding, a 3×3 kernel fits in 3 places across a 5-pixel-wide image.</p>`,
        terms: [
          ['Kernel', 'A small grid of weights (also called a filter) that slides over the image.'],
          ['Feature map', 'The grid of multiply-and-add results: one number per kernel position.'],
        ],
        scene: {
          plot: {
            x: [0, 5], y: [0, 3], at: [-3.2, 0.3], w: 6, h: 3.6, grid: 1,
            items: [
              // each pixel: a dark or bright candy with its value on a pill at its centre
              ...[0, 1, 2].flatMap((r) => [0, 0, 6, 6, 6].map((v, c) => ({ id: `px${r}${c}`, point: [c + 0.5, r + 0.5], size: 0.85, color: v ? 'yellow' : 'ink', label: String(v), off: [0, -0.7] }))),
              { id: 'win', band: [[0, 3], [0, 3]], color: 'gold', hidden: true },
            ],
          },
          zones: [
            { label: 'kernel', at: [3.7, 1.25], w: 3.4, h: 2.9, color: 'mint' },
            { label: 'feature map', at: [3.7, -2.0], w: 4.6, h: 1.6, color: 'gold' },
          ],
          nodes: [
            { id: 'k1', label: '−1   0   +1', color: 'white', at: [3.7, 2.0], w: 2.8, h: 0.6 },
            { id: 'k2', label: '−2   0   +2', color: 'white', at: [3.7, 1.1], w: 2.8, h: 0.6 },
            { id: 'k3', label: '−1   0   +1', color: 'white', at: [3.7, 0.2], w: 2.8, h: 0.6 },
            { id: 'o1', label: '24', color: 'gold', at: [2.4, -2.1], w: 1, h: 0.8, hidden: true },
            { id: 'o2', label: '24', color: 'gold', at: [3.7, -2.1], w: 1, h: 0.8, hidden: true },
            { id: 'o3', label: '0', color: 'white', at: [5.0, -2.1], w: 1, h: 0.8, hidden: true },
          ],
          flow: [
            { pulse: ['k1', 'k2', 'k3'], say: 'A 3×3 kernel: nine weights. This one compares the right column with the left.' },
            { show: 'win', say: 'Lay it over the first 3×3 patch of the image.' },
            { show: 'o1', say: 'Multiply each pixel by the weight on top, add all nine: 6 + 12 + 6 = 24.' },
            { move: 'win', to: [[1, 4], [0, 3]], say: 'Slide one pixel right and do it again: 24.' },
            { show: 'o2' },
            { move: 'win', to: [[2, 5], [0, 3]], say: 'Here the left and right columns are equal, so the total is 0.' },
            { show: 'o3' },
            { say: 'The results form the <b>feature map</b>. It is big where the pattern is.' },
          ],
        },
      },
      {
        title: 'Multiply and add, by hand',
        text: `<p>Let’s work one spot. Pair each pixel with the weight in the <b>same position</b>, multiply, and add all nine products.</p>
          <p>This kernel is a <b>Sobel</b> filter, a classic edge detector. Its left column is negative, its right column positive, and the middle row counts double. So it measures “right side minus left side”: big when the patch gets brighter towards the right, and 0 when left and right match.</p>`,
        example: '<p>A flat patch of all 5s: each row gives −5 + 0 + 5 = 0 (the middle row −10 + 0 + 10 = 0), so the total is 0. No edge, no response.</p>',
        code: 'import numpy as np\npatch = np.array([[1, 4, 8], [2, 5, 9], [1, 4, 7]])\nsobel = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])\nprint((patch * sobel).sum())   # 27',
        scene: {
          zones: [
            { label: 'image patch', at: [-4.9, 0.1], w: 3.7, h: 3.9, color: 'mint' },
            { label: 'kernel', at: [-0.6, 0.1], w: 3.7, h: 3.9, color: 'gold' },
          ],
          nodes: [
            ...[[1, 4, 8], [2, 5, 9], [1, 4, 7]].flatMap((row, r) => row.map((v, c) => ({ id: `p${r}${c}`, label: String(v), color: 'white', at: [-6 + c * 1.1, 1.2 - r * 1.1], w: 0.8, h: 0.8 }))),
            ...[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]].flatMap((row, r) => row.map((v, c) => ({ id: `k${r}${c}`, label: v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0', color: v > 0 ? 'green' : v < 0 ? 'red' : 'grey', at: [-1.7 + c * 1.1, 1.2 - r * 1.1], w: 0.8, h: 0.8 }))),
            { id: 'r1', label: '−1 + 0 + 8 = 7', color: 'white', at: [4.3, 1.2], w: 3.6, h: 0.8, hidden: true },
            { id: 'r2', label: '−4 + 0 + 18 = 14', color: 'white', at: [4.3, 0.1], w: 3.6, h: 0.8, hidden: true },
            { id: 'r3', label: '−1 + 0 + 7 = 6', color: 'white', at: [4.3, -1.0], w: 3.6, h: 0.8, hidden: true },
            { id: 'tot', label: '7 + 14 + 6 = 27', color: 'gold', at: [4.3, -2.4], w: 3.6, h: 0.9, hidden: true },
          ],
          flow: [
            { pulse: ['p00', 'p01', 'p02', 'p10', 'p11', 'p12', 'p20', 'p21', 'p22'], say: 'An image patch that gets brighter towards the right.' },
            { pulse: ['k00', 'k10', 'k20', 'k02', 'k12', 'k22'], say: 'The kernel: negative weights on the left, positive on the right.' },
            { from: 'k02', to: 'r1', token: '×', say: 'Top row: 1×(−1) + 4×0 + 8×(+1) = 7.' },
            { show: 'r1' },
            { from: 'k12', to: 'r2', token: '×', say: 'Middle row, double weights: 2×(−2) + 5×0 + 9×(+2) = 14.' },
            { show: 'r2' },
            { from: 'k22', to: 'r3', token: '×', say: 'Bottom row: 1×(−1) + 4×0 + 7×(+1) = 6.' },
            { show: 'r3' },
            { show: 'tot', say: 'All nine products added: 7 + 14 + 6 = <b>27</b>.' },
            { mark: 'tot', ok: true, say: 'Big and positive: brighter on the right. A <b>vertical edge</b> runs through here.' },
          ],
        },
      },
      {
        title: 'The weights decide the feature',
        text: `<p>The <b>pattern of the weights</b> decides what a kernel finds:</p>
          <ul>
            <li><b>Vertical edges</b>: left and right columns have opposite signs, so it measures change from left to right.</li>
            <li><b>Horizontal edges</b>: top and bottom rows have opposite signs: change from top to bottom.</li>
            <li><b>Blur</b>: every weight is positive and they add up to 1, so it gives an average of the neighbourhood and smooths details away.</li>
          </ul>
          <p>An edge kernel’s weights add up to 0, so a flat area scores 0.</p>`,
        example: '<p>On the same patch, the blur 1 2 1 / 2 4 2 / 1 2 1 (divided by 16) gives 17 + 42 + 16 = 75, and 75 ÷ 16 ≈ 4.7. The horizontal-edge kernel (−1 −2 −1 on top, +1 +2 +1 at the bottom) gives −17 + 16 = −1.</p>',
        scene: {
          plot: {
            x: [0.3, 3.7], y: [-5, 30], at: [-1.4, 0], w: 7.6, h: 5.4, grid: 0,
            xTicks: [[1, 'vertical'], [2, 'horizontal'], [3, 'blur']], yTicks: [0, 10, 20, 30], yLabel: 'response',
            items: [
              { id: 'bv', bar: [1, 27], width: 0.5, color: 'gold', label: '27', hidden: true },
              { id: 'bh', bar: [2, -1], width: 0.5, color: 'green', label: '−1', hidden: true },
              { id: 'bb', bar: [3, 4.7], width: 0.5, color: 'gold', label: '4.7', hidden: true },
            ],
          },
          nodes: [
            { id: 'patch', label: 'the same patch', sub: '1 4 8 · 2 5 9 · 1 4 7', icon: '🖼️', color: 'white', at: [4.9, 0.6], w: 3.6 },
          ],
          flow: [
            { pulse: 'patch', say: 'One patch, three kernels. Each one asks a different question.' },
            { show: 'bv', say: 'Vertical-edge kernel: left and right columns have opposite signs. Response <b>27</b>.' },
            { show: 'bh', say: 'Horizontal-edge kernel: top row against bottom row. They nearly match: <b>−1</b>.' },
            { show: 'bb', say: 'Blur kernel: all weights positive, adding to 1. An average: <b>4.7</b>.' },
            { say: 'Same pixels, different weights, different features.' },
          ],
        },
      },
      {
        title: 'Signs, whole maps and learned kernels',
        text: `<p>Slide a kernel over the <b>whole</b> image and the feature map shows <b>where</b> its pattern appears, and which way round.</p>
          <p>An edge kernel gives a big <b>positive</b> number where brightness rises (dark → bright), a big <b>negative</b> number where it falls (bright → dark), and 0 where the image is flat. So one bright shape lights up gold on one side and green on the other. A blur kernel’s weights are all positive, so on an ordinary image it never goes negative: you get a soft copy.</p>
          <p>A <b>CNN</b> doesn’t use hand-made kernels. It starts with random weights and <b>learns</b> them by backpropagation. Its first layer usually ends up with edge and blob detectors; deeper layers combine them into corners, textures and objects.</p>`,
        scene: {
          plot: {
            x: [-0.5, 6.5], y: [-45, 45], at: [0, -1.4], w: 8.4, h: 4.4, grid: 0,
            yTicks: [-36, 0, 36], xLabel: 'kernel position along the row',
            items: [
              { id: 'r1', bar: [1, 36], width: 0.6, color: 'gold', label: '+36', hidden: true },
              { id: 'r2', bar: [2, 36], width: 0.6, color: 'gold', label: '+36', hidden: true },
              { id: 'r3', bar: [3, 0], width: 0.6, color: 'grey', label: '0', hidden: true },
              { id: 'r4', bar: [4, -36], width: 0.6, color: 'green', label: '−36', hidden: true },
              { id: 'r5', bar: [5, -36], width: 0.6, color: 'green', label: '−36', hidden: true },
            ],
          },
          zones: [{ label: 'one row of the image', at: [0, 2.2], w: 8.6, h: 1.5, color: 'mint' }],
          nodes: [0, 0, 9, 9, 9, 0, 0].map((v, i) => ({ id: `q${i}`, label: String(v), color: v ? 'white' : 'ink', at: [-3.6 + i * 1.2, 2.2], w: 0.9, h: 0.8 })),
          flow: [
            { pulse: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6'], say: 'One row across a tall bright square: dark, bright, dark. The rows above and below match.' },
            { show: ['r1', 'r2'], say: 'Left edge, dark to bright: the Sobel kernel gives <b>+36</b>.' },
            { show: 'r3', say: 'Inside the square, left and right match: <b>0</b>. Flat areas stay quiet.' },
            { show: ['r4', 'r5'], say: 'Right edge, bright to dark: <b>−36</b>. Same kernel, opposite sign.' },
            { say: 'In the challenge, gold cells are positive and green cells negative.' },
            { say: 'A CNN learns kernels like these from data. Nobody types the numbers in.' },
          ],
        },
      },
    ],
    check: {
      q: 'You slide the kernel <code>[[1, 2, 1], [0, 0, 0], [-1, -2, -1]]</code> over a beach photo: plain dark sky (0) above, plain bright sand (9) below. What does the feature map show?',
      options: [
        'A strong positive line along the horizon, and 0 elsewhere',
        'Nothing: this kernel only responds to vertical edges',
        'A blurred copy of the whole photo',
        'A strong negative line along the horizon, and 0 in the plain sky and sand',
      ],
      answer: 3,
      why: 'Its top row is positive and its bottom row negative, so it measures top minus bottom: 0 × 4 − 9 × 4 = −36 at the horizon. Its weights add up to 0, so plain sky or plain sand scores 0.',
    },
  },
};
