// Lessons for ⚡ The Forge. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'fg-lora': {
    steps: [
      {
        title: 'Full fine-tuning moves every weight',
        text: `<p>Each layer of a model holds big <b>weight matrices</b>. Full fine-tuning updates <b>every number</b> in all of them. With the usual Adam optimiser that takes about 16 bytes of GPU memory per weight: over 50 GB for a 3.2-billion-weight model.</p>
          <p><b>LoRA</b> (Low-Rank Adaptation) <b>freezes</b> each original matrix <b>W</b> and trains two thin matrices beside it, <b>B</b> and <b>A</b>. Their product <b>B·A</b> has the same shape as W, and the layer now uses <b>W + B·A</b>.</p>
          <p>B starts at zero, so training begins from exactly the original model.</p>`,
        terms: [
          ['W', 'A frozen weight matrix of the base model, with d_out rows and d_in columns.'],
          ['Rank r', 'How thin B and A are: B is d_out × r and A is r × d_in. Common values: 4 to 64.'],
          ['Adapter', 'The trained B and A matrices: a small file you can save, share and swap.'],
        ],
        scene: {
          nodes: [
            { id: 'x', label: 'input x', color: 'white', at: [-5.6, 0], w: 2.2 },
            { id: 'W', label: 'W', sub: 'frozen · 3,072 × 3,072', color: 'grey', at: [-0.8, 1.6], w: 3.6, h: 1.5 },
            { id: 'A', label: 'A', sub: '8 × 3,072', color: 'orange', at: [-2.2, -1.7], w: 2.2 },
            { id: 'B', label: 'B', sub: '3,072 × 8', color: 'gold', at: [0.6, -1.7], w: 2.2 },
            { id: 'sum', label: '+', shape: 'ball', color: 'teal', at: [3.4, 0], w: 1.1, h: 1.1 },
            { id: 'out', label: 'output', color: 'green', at: [5.6, 0], w: 2.2 },
          ],
          links: [
            { from: 'x', to: 'W' }, { from: 'x', to: 'A' }, { from: 'A', to: 'B' },
            { from: 'W', to: 'sum' }, { from: 'B', to: 'sum' }, { from: 'sum', to: 'out' },
          ],
          flow: [
            { from: 'x', to: 'W', token: 'x', say: 'The input passes through the big matrix <b>W</b>, exactly as before.' },
            { pulse: 'W', say: '<b>W</b> is frozen: its 9,437,184 numbers never change.' },
            { from: 'x', to: 'A', token: 'x', say: 'A side path: the thin matrix <b>A</b> squeezes x down to just r = 8 numbers…' },
            { from: 'A', to: 'B', token: '8', say: '…and <b>B</b> expands them back to full size.' },
            { from: 'W', to: 'sum', token: 'Wx' },
            { from: 'B', to: 'sum', token: 'BAx', say: 'The two results are added: the layer now computes (W + B·A)·x.' },
            { from: 'sum', to: 'out', token: '✓' },
            { pulse: ['A', 'B'], say: 'Training updates only A and B: 49,152 numbers instead of 9,437,184.' },
            { mark: 'out', ok: true },
          ],
        },
      },
      {
        title: 'Counting LoRA’s trainable numbers',
        text: `<p>Write W’s shape as <b>d_out × d_in</b>: outputs by inputs. B is <b>d_out × r</b> and A is <b>r × d_in</b>, so one adapted matrix trains</p>
          <p><code>r · (d_in + d_out)</code> numbers.</p>
          <p>When W is square (d_in = d_out = d) that is <code>2 · d · r</code>. W itself holds <code>d_out · d_in</code> numbers, far more. The adapter grows in a straight line with r, so <b>doubling r doubles</b> the count.</p>`,
        example: '<p>A 3,072 × 3,072 matrix with r = 8: 2 × 3,072 × 8 = <b>49,152</b> numbers, just 0.52% of W’s 9,437,184. A rectangular one with 3,072 inputs and 8,192 outputs, r = 8: 8 × (3,072 + 8,192) = <b>90,112</b>.</p>',
        scene: {
          plot: {
            x: [0.4, 4.6], y: [0, 220], w: 8.5, h: 5.4, grid: 0,
            xTicks: [[1, 'r = 4'], [2, 'r = 8'], [3, 'r = 16'], [4, 'r = 32']],
            yTicks: [[0, '0'], [50, '50k'], [100, '100k'], [150, '150k'], [200, '200k']],
            yLabel: 'trainable numbers',
            items: [
              { id: 'b4', bar: [1, 24.576], width: 0.6, color: 'mint', label: '24,576', hidden: true },
              { id: 'b8', bar: [2, 49.152], width: 0.6, color: 'teal', label: '49,152', hidden: true },
              { id: 'b16', bar: [3, 98.304], width: 0.6, color: 'gold', label: '98,304', hidden: true },
              { id: 'b32', bar: [4, 196.608], width: 0.6, color: 'orange', label: '196,608', hidden: true },
            ],
          },
          flow: [
            { show: 'b4', say: 'One 3,072 × 3,072 matrix at r = 4: 2 × 3,072 × 4 = 24,576 numbers.' },
            { show: 'b8', say: 'r = 8: 49,152. Twice the rank, twice the numbers.' },
            { show: 'b16', say: 'r = 16: 98,304. Doubled again.' },
            { show: 'b32', say: 'r = 32: 196,608. The count is a straight line in r.' },
            { say: 'W itself holds 9,437,184 numbers: 48 times even the tallest bar.' },
            { pulse: 'b8', say: 'At r = 8 the adapter is just 0.52% of the matrix it adapts.' },
          ],
        },
      },
      {
        title: 'Add it up over layers and modules',
        text: `<p>LoRA adapts the same few matrices in <b>every layer</b>. You pick them by name as <b>target modules</b>, such as the attention projections <code>q_proj</code>, <code>k_proj</code>, <code>v_proj</code> and <code>o_proj</code>.</p>
          <p><code>total = layers × Σ r · (d_in + d_out)</code></p>
          <p>Σ adds one term for each adapted module. That gives you two levers: <b>doubling r</b> doubles the total, and so does adapting <b>twice as many</b> modules of the same size. Divide by the model’s size to get the share you train.</p>`,
        example: '<p>28 layers of square 3,072 × 3,072 modules, r = 8 on q_proj and v_proj: 28 × 2 × 49,152 = <b>2,752,512</b>, about 0.086% of 3.2 billion. Raise r to 16, or add k_proj and o_proj: <b>5,505,024</b> either way.</p>',
        code: 'from peft import LoraConfig, get_peft_model\ncfg = LoraConfig(r=8, lora_alpha=16,\n                 target_modules=["q_proj", "k_proj",\n                                 "v_proj", "o_proj"])\nmodel = get_peft_model(base_model, cfg)\nmodel.print_trainable_parameters()\n# our 28-layer model: 28 × 4 × 49,152 = 5,505,024',
        scene: {
          plot: {
            x: [0, 32], y: [0, 12], w: 9, h: 5.6, grid: 0,
            xTicks: [0, 8, 16, 24, 32], yTicks: [[0, '0'], [3, '3 M'], [6, '6 M'], [9, '9 M'], [12, '12 M']],
            xLabel: 'rank r', yLabel: 'trainable numbers',
            items: [
              { id: 'two', curve: (r) => 0.344064 * r, color: 'teal', label: 'q + v', off: [-1, 0], hidden: true },
              { id: 'four', curve: (r) => 0.688128 * r, color: 'gold', label: 'q, k, v, o', off: [1.3, -0.6], hidden: true },
              { id: 'p', point: [8, 2.752512], color: 'teal', hidden: true },
              { id: 'q', point: [8, 5.505024], color: 'gold', hidden: true },
              { id: 'eq', arrow: [[8, 5.505024], [16, 5.505024]], head: false, color: 'orange', hidden: true },
            ],
          },
          flow: [
            { show: 'two', say: 'Adapting q_proj and v_proj in all 28 layers: the total rises in a straight line with r.' },
            { show: 'p', say: 'At r = 8: 28 × 2 × 49,152 = 2,752,512 trainable numbers.' },
            { move: 'p', to: [16, 5.505024], say: 'Double r to 16 and the total doubles: 5,505,024.' },
            { show: 'four', say: 'Adapt all four attention modules instead, and the line is twice as steep.' },
            { show: 'q', say: 'Four modules at r = 8 land on the same 5,505,024.' },
            { show: 'eq', say: 'Two levers, one rule: double either one and the total doubles.' },
            { say: 'Even 5.5 million is only 0.17% of a 3.2-billion-weight model.' },
          ],
        },
      },
    ],
    check: {
      q: 'A LoRA adapter on <code>q_proj</code> and <code>v_proj</code> with r = 8 trains 1.5 million numbers. You raise r to 16 <b>and</b> also adapt <code>k_proj</code> and <code>o_proj</code>, which have the same shape. How many numbers does it train now?',
      options: ['3 million', '6 million', '4.5 million'],
      answer: 1,
      why: 'Doubling r doubles the count, and doubling the number of same-sized modules doubles it again: 1.5 × 2 × 2 = 6 million.',
    },
  },

  'fg-quant': {
    steps: [
      {
        title: 'Fewer bits per weight, less memory',
        text: `<p>A model’s weights are numbers, and each one is stored with a fixed number of <b>bits</b>. Most models ship in <b>16-bit</b>: 2 bytes per weight. <b>Quantization</b> stores them with fewer bits.</p>
          <p><code>memory in bytes = parameters × bits ÷ 8</code></p>
          <p>Every halving of the bits halves the memory: 16-bit → 8-bit → 4-bit.</p>`,
        terms: [
          ['Bit', 'A single 0 or 1. Eight bits make one byte.'],
          ['GB', 'Here, a billion bytes.'],
        ],
        example: '<p>A 13-billion-parameter model needs 13 × 16 ÷ 8 = <b>26 GB</b> at 16-bit, <b>13 GB</b> at 8-bit and <b>6.5 GB</b> at 4-bit. On a 12 GB gaming GPU only the 4-bit version fits. (That is the weights alone: running the model needs some room on top.)</p>',
        code: 'params = 13e9\nfor bits in (16, 8, 4):\n    gb = params * bits / 8 / 1e9\n    print(f"{bits}-bit: {gb} GB")\n# 16-bit: 26.0 GB · 8-bit: 13.0 GB · 4-bit: 6.5 GB',
        scene: {
          plot: {
            x: [0.4, 3.6], y: [0, 30], w: 8, h: 5.4, grid: 0,
            xTicks: [[1, '16-bit'], [2, '8-bit'], [3, '4-bit']], yTicks: [0, 10, 20, 30], yLabel: 'GB of weights',
            items: [
              { id: 'b16', bar: [1, 26], width: 0.6, color: 'blue', label: '26 GB', hidden: true },
              { id: 'b8', bar: [2, 13], width: 0.6, color: 'green', label: '13 GB', hidden: true },
              { id: 'b4', bar: [3, 6.5], width: 0.6, color: 'orange', label: '6.5 GB', hidden: true },
              { id: 'gpu', arrow: [[0.4, 12], [3.6, 12]], head: false, color: 'red', label: 'GPU: 12 GB', off: [-1.3, 0.35], hidden: true },
            ],
          },
          flow: [
            { show: 'b16', say: '16-bit: 2 bytes per weight, so 13 billion weights need 26 GB.' },
            { show: 'gpu', say: 'This GPU has 12 GB. The 16-bit model is far too big.' },
            { mark: 'b16', ok: false },
            { show: 'b8', say: '8-bit halves it to 13 GB: still 1 GB too many.' },
            { mark: 'b8', ok: false },
            { show: 'b4', say: '4-bit halves it again: 6.5 GB fits.' },
            { mark: 'b4', ok: true },
            { say: 'The rule every time: parameters × bits ÷ 8 bytes.' },
          ],
        },
      },
      {
        title: 'Squeezing costs accuracy, unevenly',
        text: `<p>Fewer bits means fewer possible values: 8 bits allow 256 levels, 4 bits only 16. Each weight is <b>rounded</b> to the nearest level, so the model gets slightly blurry and loses some accuracy.</p>
          <p>Most layers barely notice. Two are fragile: the <b>embeddings</b>, which turn each token into its vector, and the <b>output head</b>, which scores every token in the vocabulary to choose the next one. Their rounding errors touch every prediction.</p>`,
        example: '<p>Store each weight as a whole number times a scale. At 4 bits the whole numbers run from −8 to 7; with a scale of 0.125, the weight 0.30 becomes 2 × 0.125 = 0.25. At 8 bits (−128 to 127, scale 1/128) it becomes 38/128 ≈ 0.297.</p>',
        scene: {
          plot: {
            x: [0.4, 5.6], y: [0, 3], w: 9.5, h: 5, grid: 0,
            xTicks: [[1, 'embed'], [2, 'blocks 1'], [3, 'blocks 2'], [4, 'blocks 3'], [5, 'head']],
            yTicks: [0, 1, 2, 3], yLabel: 'accuracy points lost at 4-bit',
            items: [
              { id: 'e', bar: [1, 2.0], width: 0.6, color: 'red', label: '2.0', hidden: true },
              { id: 'k1', bar: [2, 0.3], width: 0.6, color: 'teal', label: '0.3', hidden: true },
              { id: 'k2', bar: [3, 0.4], width: 0.6, color: 'teal', label: '0.4', hidden: true },
              { id: 'k3', bar: [4, 0.5], width: 0.6, color: 'teal', label: '0.5', hidden: true },
              { id: 'h', bar: [5, 2.5], width: 0.6, color: 'red', label: '2.5', hidden: true },
            ],
          },
          flow: [
            { say: 'At 16-bit our 13B model scores 80% on a test. Now squeeze each part to 4-bit.' },
            { show: ['k1', 'k2', 'k3'], say: 'The three groups of transformer blocks lose half a point or less each.' },
            { show: 'e', say: 'The embeddings lose 2 points: every token’s vector gets blurred.' },
            { show: 'h', say: 'The output head loses 2.5: it picks every next token.' },
            { pulse: ['e', 'h'], say: 'Each of these two costs more than all the blocks together.' },
            { say: 'All at 4-bit: 5.7 points lost, from 80% down to 74.3%.' },
          ],
        },
      },
      {
        title: 'Mixed precision: protect the fragile layers',
        text: `<p>Nothing forces every layer to use the same bits. <b>Mixed precision</b> keeps the sensitive layers at 16-bit and squeezes the rest to 4-bit, saving memory where it costs the least accuracy.</p>
          <p>Our 13B model has 12 billion weights in its blocks and 0.5 billion each in the embeddings and the head. Starting from 80%:</p>
          <ul>
            <li><b>All 4-bit</b>: 6.5 GB, but accuracy falls to 74.3%.</li>
            <li><b>All 8-bit</b>: 13 GB, too big for the 12 GB GPU.</li>
            <li><b>Mixed</b>: blocks 12 × 4 ÷ 8 = 6 GB, plus embeddings and head 1 × 16 ÷ 8 = 2 GB. That is <b>8 GB</b>, at 80 − 1.2 = <b>78.8%</b>.</li>
          </ul>`,
        code: 'from transformers import BitsAndBytesConfig\nbnb = BitsAndBytesConfig(\n    load_in_4bit=True,\n    # leave the fragile output head unquantized\n    llm_int8_skip_modules=["lm_head"],\n)',
        scene: {
          plot: {
            x: [0, 28], y: [72, 81], w: 9.5, h: 5.4, grid: 3,
            xTicks: [0, 6, 12, 18, 24], yTicks: [[72, '72%'], [75, '75%'], [78, '78%'], [81, '81%']],
            xLabel: 'GPU memory (GB)',
            items: [
              { id: 'goal', band: [[0, 12], [78, 81]], color: 'green', label: 'fits 12 GB, ≥ 78%', off: [0, -0.5], hidden: true },
              { id: 'plan', point: [26, 80], color: 'gold', label: 'all 16-bit', trail: true },
            ],
          },
          flow: [
            { show: 'goal', say: 'The goal: fit in 12 GB and keep at least 78% accuracy.' },
            { pulse: 'plan', say: 'All 16-bit: 80% accurate, but 26 GB does not fit.' },
            { mark: 'plan', ok: false },
            { move: 'plan', to: [6.5, 74.3], say: 'All 4-bit: 6.5 GB fits, but accuracy falls to 74.3%.' },
            { set: 'plan', sub: 'all 4-bit' },
            { mark: 'plan', ok: false },
            { move: 'plan', to: [8, 78.8], say: 'Mixed: blocks at 4-bit, embeddings and head kept at 16-bit.' },
            { set: 'plan', sub: 'mixed' },
            { mark: 'plan', ok: true, say: '8 GB and 78.8%: inside the goal.' },
          ],
        },
      },
    ],
    check: {
      q: 'A 4-bit model fits your GPU, but its answers got noticeably worse. Which change buys back the most accuracy for the least extra memory?',
      options: [
        'Put every layer back to 8-bit',
        'Put the big middle blocks back to 16-bit, since they hold most of the weights',
        'Put just the embeddings and the output head back to 16-bit',
      ],
      answer: 2,
      why: 'Those two layers lose the most accuracy when squeezed, yet usually hold only a small share of the weights, so protecting them costs little memory.',
    },
  },

  'fg-batch': {
    steps: [
      {
        title: 'One GPU run serves a whole batch',
        text: `<p>To write each token, an LLM reads <b>all of its weights</b> from GPU memory. That reading is the slow part. The maths for one request leaves most of the GPU’s thousands of cores idle.</p>
          <p>So servers group waiting requests into a <b>batch</b> and answer them in <b>one run</b>. The weights are read once for everybody, and a batch of 10 takes about as long as a batch of 1.</p>`,
        terms: [
          ['Batch', 'A group of requests handled together in one GPU run.'],
          ['Throughput', 'How many requests the server finishes per second.'],
          ['Latency', 'How long one user waits for an answer.'],
        ],
        example: '<p>In our simple picture, one run takes 40 ms whether it carries 1 request or 10. One at a time, the GPU finishes 25 requests a second. Ten at a time: 250 a second.</p>',
        scene: {
          nodes: [
            { id: 'q1', label: '10 requests', sub: 'one at a time', icon: '🧍', color: 'white', at: [-4.6, 1.7], w: 3 },
            { id: 'g1', label: 'GPU', sub: 'idle', icon: '🔥', color: 'grey', at: [1.6, 1.7] },
            { id: 'n1', label: 'throughput', sub: '25 req/s', color: 'orange', at: [5.6, 1.7], w: 2.6, hidden: true },
            { id: 'q2', label: '10 requests', sub: 'as one batch', icon: '👥', color: 'white', at: [-4.6, -1.9], w: 3 },
            { id: 'g2', label: 'GPU', sub: 'idle', icon: '🔥', color: 'gold', at: [1.6, -1.9] },
            { id: 'n2', label: 'throughput', sub: '250 req/s', color: 'green', at: [5.6, -1.9], w: 2.6, hidden: true },
          ],
          links: [{ from: 'q1', to: 'g1' }, { from: 'g1', to: 'n1' }, { from: 'q2', to: 'g2' }, { from: 'g2', to: 'n2' }],
          flow: [
            { from: 'q1', to: 'g1', token: '1', say: 'One request per run: the GPU reads every weight for a single answer.' },
            { set: 'g1', sub: 'run 1 · 40 ms' },
            { from: 'q1', to: 'g1', token: '2', say: 'The next one waits its turn, and the weights are read all over again.' },
            { set: 'g1', sub: '10 runs · 400 ms', say: 'Ten requests take ten runs: 400 ms of GPU time.' },
            { show: 'n1' },
            { from: 'q2', to: 'g2', token: '10', say: 'Batched: all ten share one run and one read of the weights.' },
            { set: 'g2', sub: '1 run · 40 ms', say: 'One run, about 40 ms, for all ten.' },
            { show: 'n2', say: 'Same GPU, ten times the throughput.' },
            { mark: 'n2', ok: true },
          ],
        },
      },
      {
        title: 'Waiting fills the batch, but costs time',
        text: `<p>A batch only fills if you <b>wait</b> for requests to arrive. That is the trade-off:</p>
          <ul>
            <li>Serve at once: small batches, many GPU runs, short waits (low <b>latency</b>).</li>
            <li>Wait longer: full batches, fewer runs, more <b>throughput</b>, but everyone in the queue waits longer.</li>
          </ul>
          <p>Say one request arrives every 10 ms, and a 40 ms run serves up to 10. Collect <i>b</i> requests per run and each one costs <code>40 ÷ b</code> ms of GPU time, while the average wait before the run is <code>5 · (b − 1)</code> ms.</p>`,
        scene: {
          plot: {
            x: [1, 10], y: [0, 50], w: 9, h: 5.4, grid: 0,
            xTicks: [1, 2, 4, 6, 8, 10], yTicks: [0, 10, 20, 30, 40, 50], xLabel: 'batch size b', yLabel: 'ms',
            items: [
              { id: 'gpu', curve: (b) => 40 / b, color: 'green', label: 'GPU time each', off: [-7.5, 3.5], hidden: true },
              { id: 'wait', curve: (b) => 5 * (b - 1), color: 'red', label: 'average wait', off: [-1.1, 0], hidden: true },
              { id: 'pg', point: [2, 20], color: 'green', hidden: true },
              { id: 'pw', point: [2, 5], color: 'red', hidden: true },
            ],
          },
          flow: [
            { show: 'gpu', say: 'The green curve: GPU time per request, 40 ÷ b. Sharing the run makes it fall fast.' },
            { show: 'wait', say: 'The red curve: average wait, 5 · (b − 1) ms. It grows with every request you wait for.' },
            { show: ['pg', 'pw'], say: 'At b = 2: 20 ms of GPU time each, and 5 ms of waiting.' },
            { move: ['pg', 'pw'], to: [[8, 5], [8, 35]], dur: 1.4, say: 'At b = 8: only 5 ms of GPU time each, but 35 ms of waiting.' },
            { say: 'Neither extreme wins. Grow the batch only as far as your users’ patience allows.' },
          ],
        },
      },
      {
        title: 'Serve when the oldest runs out of patience',
        text: `<p>Every request has a <b>patience</b>: the longest it will wait before its user gives up. The <b>oldest</b> request in the queue always has the least patience left, so it sets the deadline for everyone.</p>
          <ul>
            <li>The oldest still has time? <b>Wait</b>, and let the batch fill.</li>
            <li>The oldest is at its limit? <b>Serve now</b>, full batch or not.</li>
            <li>Nobody waiting? Don’t run: an empty run is wasted.</li>
          </ul>
          <p>If more are waiting than one batch holds, the oldest go first. Watch who is left behind.</p>`,
        example: '<p>Patience 4 ticks. A arrives at tick 1, so it must be served by tick 5. B and C arrive at tick 2, D at tick 4. Serving at tick 5 takes all four in <b>one</b> run; serving at every arrival takes three.</p>',
        scene: {
          zones: [{ label: 'queue (oldest first)', at: [-2.25, -0.9], w: 9.4, h: 2, color: 'mint' }],
          nodes: [
            { id: 'clock', label: '⏰ clock', sub: 'tick 1', color: 'white', at: [-2.2, 2.1], w: 3 },
            { id: 'a', label: 'A', sub: 'by tick 5', color: 'gold', at: [1.2, -0.9], w: 2, hidden: true },
            { id: 'b', label: 'B', sub: 'by tick 6', color: 'white', at: [-1.1, -0.9], w: 2, hidden: true },
            { id: 'c', label: 'C', sub: 'by tick 6', color: 'white', at: [-3.4, -0.9], w: 2, hidden: true },
            { id: 'd', label: 'D', sub: 'by tick 8', color: 'white', at: [-5.7, -0.9], w: 2, hidden: true },
            { id: 'gpu', label: 'GPU', sub: 'up to 10', icon: '🔥', color: 'orange', at: [4.6, -0.9] },
          ],
          flow: [
            { show: 'a', say: 'Tick 1: A arrives. With patience 4, it must be served by tick 5.' },
            { set: 'clock', sub: 'tick 2' },
            { show: ['b', 'c'], say: 'Tick 2: B and C join. A is the oldest, so its deadline rules.' },
            { set: 'clock', sub: 'tick 3', say: 'Tick 3: A still has time, so you wait.' },
            { set: 'clock', sub: 'tick 4' },
            { show: 'd', say: 'Tick 4: D arrives. A can wait one more tick.' },
            { set: 'clock', sub: 'tick 5', say: 'Tick 5: A is at its limit. Serve now!' },
            { from: 'a', to: 'gpu', token: '×4', say: 'One run takes all four, oldest first.' },
            { hide: ['a', 'b', 'c', 'd'] },
            { mark: 'gpu', ok: true, say: 'One run instead of three, and nobody gave up.' },
          ],
        },
      },
      {
        title: 'Continuous batching: join a running batch',
        text: `<p>Real answers have different lengths. With <b>static batching</b> a batch starts together and ends together. Short answers leave their slots idle until the longest one finishes, and new requests wait for the whole batch.</p>
          <p><b>Continuous batching</b>, used by servers such as <b>vLLM</b>, schedules one token step at a time. The moment an answer finishes, a waiting request takes its slot at the very next step.</p>
          <p>The GPU stays full, and nobody waits for a stranger’s long answer.</p>`,
        terms: [
          ['Slot', 'A place in the running batch, held by one request while it generates.'],
          ['vLLM', 'A popular open-source server for running LLMs fast.'],
        ],
        scene: {
          plot: {
            x: [0, 12], y: [0, 3], w: 9.6, h: 4.8,
            xTicks: [0, 3, 6, 9, 12], yTicks: [[2.5, 'slot 1'], [1.5, 'slot 2'], [0.5, 'slot 3']],
            xLabel: 'time (token steps)',
            items: [
              { id: 'A', band: [[0, 3], [2.1, 2.9]], color: 'teal', label: 'A', off: [0, -0.94], hidden: true },
              { id: 'B', band: [[0, 7], [1.1, 1.9]], color: 'teal', label: 'B', off: [0, -0.94], hidden: true },
              { id: 'C', band: [[0, 4], [0.1, 0.9]], color: 'teal', label: 'C', off: [0, -0.94], hidden: true },
              { id: 'D', band: [[7, 11], [2.1, 2.9]], color: 'gold', label: 'D', off: [0, -0.94], hidden: true },
              { id: 'E', band: [[7, 10], [0.1, 0.9]], color: 'gold', label: 'E', off: [0, -0.94], hidden: true },
            ],
          },
          flow: [
            { show: ['A', 'B', 'C'], say: 'Static batching: A, B and C start together. Their answers have different lengths.' },
            { show: ['D', 'E'], say: 'D and E arrive at steps 1 and 2, but must wait for the whole batch.' },
            { pulse: 'B', say: 'Slots 1 and 3 sit idle until B, the longest, ends at step 7.' },
            { say: 'Everyone is done only at step 11.' },
            { move: 'D', to: [[3, 7], [2.1, 2.9]], say: 'Continuous batching: D takes A’s slot the moment A finishes.' },
            { move: 'E', to: [[4, 7], [0.1, 0.9]], say: 'E takes C’s slot at step 4.' },
            { mark: 'D', ok: true, say: 'No idle slots, and everyone is done at step 7 instead of 11.' },
          ],
        },
      },
    ],
    check: {
      q: 'Patience is 5 ticks and the GPU takes up to 10 requests. Four are waiting; the oldest arrived 5 ticks ago. More will arrive next tick. What should you do?',
      options: [
        'Serve now: the oldest is at its limit, even though the batch isn’t full',
        'Wait one more tick so the batch gets fuller',
        'Wait until 10 requests have gathered',
      ],
      answer: 0,
      why: 'The oldest request sets the deadline. One more tick and it gives up, so serve now; the newcomers can ride in the next run.',
    },
  },
};
