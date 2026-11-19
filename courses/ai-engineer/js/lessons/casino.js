// Lessons for 🎲 Probability Casino. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.

// Two-outcome entropy, in bits (0 when one outcome is certain).
const h2 = (p) => (p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)));

// The three coins of the Coin Detective lesson, as bars on a belief chart.
const coinTicks = [[1, 'Gold'], [2, 'Silver'], [3, 'Copper']];

export default {
  'prob-bayes': {
    steps: [
      {
        title: 'Hypotheses, priors and likelihoods',
        text: `<p>At a mela in Pune, a magician flips one of three coins hidden in her hand. <b>Gold</b> lands heads 90% of the time, <b>Silver</b> 60% and <b>Copper</b> 30%. Which coin is it?</p>
          <p>Each coin is a <b>hypothesis</b>. Before any flip you have no reason to prefer one, so your <b>prior</b> belief is 1/3 each.</p>
          <p>Then a flip lands heads. Ask every hypothesis: <i>if this were the coin, how likely was what I just saw?</i> That number is its <b>likelihood</b>. A coin that explains the evidence well should gain belief; one that finds it surprising should lose some.</p>`,
        terms: [
          ['Hypothesis', 'One possible explanation: “it’s the Gold coin”.'],
          ['Prior', 'How much you believe each hypothesis before the new evidence.'],
          ['Likelihood', 'How probable the evidence is if that hypothesis is true, e.g. P(heads | Gold) = 0.9.'],
        ],
        scene: {
          nodes: [
            { id: 'coin', label: 'Mystery coin', sub: 'not flipped yet', icon: '🪙', color: 'white', at: [0, 2.2], w: 3.2 },
            { id: 'gold', label: 'Gold coin', sub: 'heads 90%', color: 'gold', at: [-4, -1.4], w: 3 },
            { id: 'silver', label: 'Silver coin', sub: 'heads 60%', color: 'grey', at: [0, -1.4], w: 3 },
            { id: 'copper', label: 'Copper coin', sub: 'heads 30%', color: 'orange', at: [4, -1.4], w: 3 },
          ],
          flow: [
            { pulse: ['gold', 'silver', 'copper'], say: 'Three hypotheses. With no evidence yet, each starts at 1/3.' },
            { set: 'coin', sub: 'heads!', say: 'The magician flips: <b>heads</b>. Now ask each coin…' },
            { from: 'coin', to: 'gold', token: 'H', say: '…if it were Gold, how likely was heads? 0.9: no surprise at all.' },
            { from: 'coin', to: 'silver', token: 'H', say: 'Silver: 0.6. Fairly expected.' },
            { from: 'coin', to: 'copper', token: 'H', say: 'Copper: only 0.3. A bit of a surprise.' },
            { pulse: ['gold', 'silver', 'copper'], say: 'These are the <b>likelihoods</b>: 0.9, 0.6 and 0.3.' },
            { mark: 'gold', ok: true, say: 'Heads is evidence for Gold and against Copper. Nothing is proven yet.' },
          ],
        },
      },
      {
        title: 'Bayes’ rule: multiply, then normalise',
        text: `<p>Bayes’ rule turns that intuition into arithmetic:</p>
          <p><code>posterior ∝ likelihood × prior</code></p>
          <p>The symbol ∝ means “proportional to”. Multiply each hypothesis’s prior by the likelihood of the evidence under it. The results no longer add up to 1, so <b>normalise</b>: divide each one by their total.</p>
          <p>The <b>posterior</b> is your updated belief. It becomes the prior for the next flip, so after every flip you repeat the same two moves.</p>`,
        example: '<p>Heads, starting from 1/3 each: 0.9 × ⅓ = 0.30, 0.6 × ⅓ = 0.20, 0.3 × ⅓ = 0.10. The total is 0.60. Divide by it: Gold <b>50%</b>, Silver <b>33%</b>, Copper <b>17%</b>. A second heads gives 64%, 29% and 7%.</p>',
        scene: {
          plot: {
            x: [0.4, 3.6], y: [0, 0.6], w: 7.5, h: 5, grid: 0,
            xTicks: coinTicks, yTicks: [0, 0.2, 0.4, 0.6], yLabel: 'belief',
            items: [
              { id: 'g', bar: [1, 1 / 3], color: 'gold', label: '⅓' },
              { id: 's', bar: [2, 1 / 3], color: 'grey', label: '⅓' },
              { id: 'c', bar: [3, 1 / 3], color: 'orange', label: '⅓' },
            ],
          },
          flow: [
            { pulse: ['g', 's', 'c'], say: 'The prior: ⅓ each. Then the flip lands heads.' },
            { move: ['g', 's', 'c'], to: [0.3, 0.2, 0.1], say: 'Multiply each prior by its likelihood: ⅓ × 0.9, ⅓ × 0.6, ⅓ × 0.3.' },
            { set: 'g', sub: '0.30' },
            { set: 's', sub: '0.20' },
            { set: 'c', sub: '0.10', say: 'That gives 0.30, 0.20 and 0.10. They add up to only 0.60.' },
            { move: ['g', 's', 'c'], to: [0.5, 1 / 3, 1 / 6], say: '<b>Normalise</b>: divide each by 0.60, so the beliefs sum to 1 again.' },
            { set: 'g', sub: '50%' },
            { set: 's', sub: '33%' },
            { set: 'c', sub: '17%', say: 'The posterior: Gold 50%, Silver 33%, Copper 17%.' },
            { pulse: ['g', 's', 'c'], say: 'This posterior is the prior for the next flip.' },
          ],
        },
      },
      {
        title: 'Know when to accuse',
        text: `<p>After each flip, your belief in the leading coin is also your <b>chance of being right</b> if you accuse now. At 80% you would be wrong about 1 time in 5.</p>
          <p>So pick your line before you start, based on what a mistake costs. If a wrong accusation loses everything, wait until the leader passes 90% or more. If flips are expensive and mistakes are cheap, you can commit sooner.</p>
          <p>And don’t trust an early lead: one surprising flip can knock it back.</p>`,
        code: 'p_heads = [0.9, 0.6, 0.3]       # Gold, Silver, Copper\nbelief = [1/3, 1/3, 1/3]\nfor flip in "TTTHTTT":\n    like = [p if flip == "H" else 1 - p for p in p_heads]\n    belief = [b * l for b, l in zip(belief, like)]\n    total = sum(belief)\n    belief = [b / total for b in belief]\n    if max(belief) >= 0.9:\n        break                   # sure enough: accuse',
        scene: {
          plot: {
            x: [0.4, 3.6], y: [0, 1], w: 7.5, h: 5, grid: 0,
            xTicks: coinTicks, yTicks: [[0, '0%'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [0.9, '90%']], yLabel: 'belief',
            items: [
              { id: 'line', band: [[0.4, 3.6], [0.9, 1]], color: 'green', label: 'accuse zone: 90%+', hidden: true },
              { id: 'g', bar: [1, 1 / 3], color: 'gold' },
              { id: 's', bar: [2, 1 / 3], color: 'grey' },
              { id: 'c', bar: [3, 1 / 3], color: 'orange' },
            ],
          },
          flow: [
            { show: 'line', say: 'Your rule: accuse only when one coin passes 90%. Below that, flip again.' },
            { move: ['g', 's', 'c'], to: [0.0833, 0.3333, 0.5833], say: 'Tails. Copper leads with 58%.' },
            { move: ['g', 's', 'c'], to: [0.0152, 0.2424, 0.7424], say: 'Tails again: 74%.' },
            { move: ['g', 's', 'c'], to: [0.0025, 0.1569, 0.8407], say: 'A third tails: 84%. Tempting, but you’d be wrong about 1 time in 6.' },
            { move: ['g', 's', 'c'], to: [0.0063, 0.27, 0.7236], say: 'Heads! Copper drops back to 72%. Evidence can swing both ways.' },
            { move: ['g', 's', 'c'], to: [0.001, 0.1756, 0.8234], say: 'Tails: 82%.' },
            { move: ['g', 's', 'c'], to: [0.0002, 0.1086, 0.8912], say: 'Tails: 89%. Still just short of the line.' },
            { move: ['g', 's', 'c'], to: [0, 0.0651, 0.9349], say: 'Tails: 93.5%. Now it clears the line.' },
            { mark: 'c', ok: true, say: 'Accuse Copper. The chance of being wrong is down to about 6.5%.' },
          ],
        },
      },
    ],
    check: {
      q: 'A bag holds a fair die (it rolls a six 1 time in 6) and a loaded die (a six 1 time in 2). You pick one at random and roll a six. How likely is it that you picked the loaded die?',
      options: ['50%', '75%', '83%'],
      answer: 1,
      why: 'Prior × likelihood: ½ × ½ = 3/12 for the loaded die and ½ × ⅙ = 1/12 for the fair one. Normalise: 3/12 ÷ 4/12 = 75%.',
    },
  },

  'prob-entropy': {
    steps: [
      {
        title: 'Surprise, measured in bits',
        text: `<p>Information theory measures <b>surprise</b>. If something has probability <i>p</i>, seeing it happen gives you <code>−log₂ p</code> bits of surprise.</p>
          <p>A sure thing (p = 1) gives 0 bits: you knew it already. A fair coin landing heads (p = ½) gives 1 bit. Every time the probability halves, the surprise goes up by one more bit.</p>
          <p>So rare events carry a lot of surprise, and common ones barely register.</p>`,
        terms: [
          ['Bit', 'The surprise of one fair coin flip, or the answer to one even yes-or-no question.'],
          ['−log₂ p', 'How many times you halve 1 to get down to p. For p = ¼ that is 2.'],
        ],
        scene: {
          plot: {
            x: [0, 1], y: [0, 4], w: 8, h: 5, grid: 0,
            xTicks: [[0.125, '⅛'], [0.25, '¼'], [0.5, '½'], [1, '1']], yTicks: [0, 1, 2, 3, 4],
            xLabel: 'probability p', yLabel: 'surprise (bits)',
            items: [
              { id: 'surp', curve: (p) => -Math.log2(p), color: 'teal', hidden: true },
              { id: 'pt', point: [1, 0], color: 'gold', label: '0 bits' },
            ],
          },
          flow: [
            { show: 'surp', say: 'Surprise of an outcome with probability p: −log₂ p bits.' },
            { pulse: 'pt', say: 'Certain (p = 1): zero bits. You learn nothing new.' },
            { move: 'pt', to: [0.5, 1], say: 'A fair coin lands heads (p = ½): 1 bit.' },
            { set: 'pt', sub: '1 bit' },
            { move: 'pt', to: [0.25, 2], say: 'A card turns out to be a heart (p = ¼): 2 bits.' },
            { set: 'pt', sub: '2 bits' },
            { move: 'pt', to: [0.125, 3], say: 'A 1-in-8 event: 3 bits. Each halving of p adds one bit.' },
            { set: 'pt', sub: '3 bits' },
          ],
        },
      },
      {
        title: 'Entropy is the average surprise',
        text: `<p><b>Entropy</b> is the surprise you should expect from one draw on average: each outcome’s surprise, weighted by how often it happens.</p>
          <p><code>H = −Σ p·log₂ p</code></p>
          <p>Σ means “add up over every outcome”. An outcome with p = 0 never happens, so it adds nothing.</p>
          <p>Put 12 candies in jars and draw one with your eyes shut. All in one jar: H = 0 bits. Two equal jars: 1 bit. Four equal jars: 2 bits. Uneven splits land in between.</p>`,
        code: 'import math\n\ndef entropy(counts):\n    n = sum(counts)\n    return -sum(c / n * math.log2(c / n)\n                for c in counts if c > 0)\n\nprint(entropy([6, 3, 3]))   # 1.5\nprint(entropy([9, 3]))      # 0.811…',
        scene: {
          nodes: [
            { id: 'H', label: 'Entropy H', sub: '0 bits', icon: '🎲', color: 'gold', at: [4.3, 0.6], w: 2.8 },
          ],
          plot: {
            x: [0.4, 4.6], y: [0, 1], w: 6.6, h: 5, at: [-1.6, 0], grid: 0,
            xTicks: [[1, 'A'], [2, 'B'], [3, 'C'], [4, 'D']], yTicks: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']],
            xLabel: 'jar', yLabel: 'share p',
            items: [
              { id: 'j1', bar: [1, 1], color: 'gold' },
              { id: 'j2', bar: [2, 0], color: 'green' },
              { id: 'j3', bar: [3, 0], color: 'orange' },
              { id: 'j4', bar: [4, 0], color: 'teal' },
            ],
          },
          flow: [
            { pulse: 'j1', say: 'All 12 candies in jar A: you know what you’ll draw. H = 0.' },
            { move: ['j1', 'j2', 'j3', 'j4'], to: [0.5, 0.5, 0, 0], say: 'Split them 6 and 6: p = ½ for each jar.' },
            { set: 'H', sub: '1 bit', say: 'Every draw is like a coin flip: H = 1 bit.' },
            { move: ['j1', 'j2', 'j3', 'j4'], to: [0.5, 0.25, 0.25, 0], say: 'Now 6, 3 and 3: surprises of 1, 2 and 2 bits.' },
            { set: 'H', sub: '1.5 bits', say: 'Average: ½ × 1 + ¼ × 2 + ¼ × 2 = 1.5 bits.' },
            { move: ['j1', 'j2', 'j3', 'j4'], to: [0.25, 0.25, 0.25, 0.25], say: '3 in each jar: every draw is a 1-in-4 surprise.' },
            { set: 'H', sub: '2 bits', say: 'H = 2 bits, the most four jars can give.' },
            { move: ['j1', 'j2', 'j3', 'j4'], to: [0.75, 0.25, 0, 0], say: '9 and 3: ¾ × 0.415 + ¼ × 2.' },
            { set: 'H', sub: '0.81 bits', say: 'H = 0.81 bits: lopsided jars, less surprise.' },
          ],
        },
      },
      {
        title: 'Even spreads have the most entropy',
        text: `<p>Entropy is highest when every outcome is equally likely, because then you can’t predict anything. With <i>n</i> equally likely outcomes, H = log₂ <i>n</i>: 1 bit for 2, 2 bits for 4. It is lowest, 0, when one outcome is certain.</p>
          <p>Every split in between lands in between. Evening out the jars raises H; piling the candies up lowers it.</p>
          <p>This matters in ML. A prediction with low entropy is a <b>confident</b> one, and <b>cross-entropy</b>, the loss behind most classifiers and LLMs, is built on the same formula.</p>`,
        scene: {
          plot: {
            x: [0, 1], y: [0, 1.2], w: 8, h: 5, grid: 0,
            xTicks: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']], yTicks: [0, 0.5, 1],
            xLabel: 'share of candies in jar B', yLabel: 'H (bits)',
            items: [
              { id: 'hb', curve: h2, color: 'teal', hidden: true },
              { id: 'pt', point: [0, 0], color: 'gold', label: '0 bits' },
            ],
          },
          flow: [
            { show: 'hb', say: 'Two jars, A and B. All candies in A: H = 0.' },
            { move: 'pt', to: [0.1, 0.469], say: 'Move 10% into jar B: H = 0.47 bits.' },
            { set: 'pt', sub: '0.47' },
            { move: 'pt', to: [0.25, 0.811], say: 'A quarter in B: 0.81 bits.' },
            { set: 'pt', sub: '0.81' },
            { move: 'pt', to: [0.5, 1], say: 'Half and half: the peak, 1 bit. An even split is the hardest to predict.' },
            { set: 'pt', sub: '1 bit' },
            { move: 'pt', to: [0.9, 0.469], say: 'Keep going to 90% in B, and H falls again: 0.47.' },
            { set: 'pt', sub: '0.47', say: 'Lopsided means predictable: low entropy, like a confident model.' },
          ],
        },
      },
    ],
    check: {
      q: 'Eight horses are in a race, and each is equally likely to win. How much entropy is there in the result?',
      options: ['8 bits', '4 bits', '3 bits'],
      answer: 2,
      why: 'Each horse has p = ⅛, which is three halvings of 1, so every result carries 3 bits of surprise. The average is therefore 3 bits: H = log₂ 8 = 3.',
    },
  },

  'prob-boss': {
    steps: [
      {
        title: 'Close odds make weak clues',
        text: `<p>A flip is only useful if the suspects <b>disagree</b> about it. The size of that disagreement is the <b>likelihood ratio</b>: how many times more probable the flip is under one hypothesis than under another.</p>
          <p>Coins with 90% and 10% heads disagree hugely: a heads is 9 times likelier from the first. Coins with 65% and 50% heads barely disagree: a heads is only 1.3 times likelier from the first, and a tails 0.7 times as likely.</p>
          <p>Close hypotheses make every flip a weak clue.</p>`,
        terms: [
          ['Likelihood ratio', 'P(evidence | A) ÷ P(evidence | B). Above 1 favours A; below 1 favours B.'],
        ],
        scene: {
          plot: {
            x: [0.2, 5.8], y: [0, 1], w: 8.5, h: 4.8, grid: 0,
            xTicks: [[1.5, 'far apart'], [4.5, 'close']], yTicks: [[0, '0%'], [0.5, '50%'], [1, '100%']],
            yLabel: 'chance of heads',
            items: [
              { id: 'f1', bar: [1, 0.9], color: 'gold', label: '90%', hidden: true },
              { id: 'f2', bar: [2, 0.1], color: 'orange', label: '10%', hidden: true },
              { id: 'c1', bar: [4, 0.65], color: 'gold', label: '65%', hidden: true },
              { id: 'c2', bar: [5, 0.5], color: 'orange', label: '50%', hidden: true },
            ],
          },
          flow: [
            { show: ['f1', 'f2'], say: 'Two very different coins: 90% heads and 10% heads.' },
            { pulse: 'f1', say: 'A heads is 0.9 ÷ 0.1 = <b>9 times</b> likelier from the first coin.' },
            { pulse: 'f2', say: 'A tails is 9 times likelier from the second. Every flip is a strong clue.' },
            { show: ['c1', 'c2'], say: 'Two close coins: 65% heads and 50% heads.' },
            { pulse: 'c1', say: 'A heads is only 0.65 ÷ 0.5 = <b>1.3 times</b> likelier from the first.' },
            { pulse: 'c2', say: 'A tails: 0.35 ÷ 0.5 = 0.7. A small nudge the other way.' },
            { say: 'Close hypotheses predict almost the same flips, so each flip says little.' },
          ],
        },
      },
      {
        title: 'Evidence multiplies, flip by flip',
        text: `<p>To compare two suspects, use <b>odds</b>: your belief in A divided by your belief in B. Bayes’ rule then becomes simple: after each flip, multiply the odds by that flip’s likelihood ratio.</p>
          <p>With the 65% and 50% coins, each heads multiplies the odds for A by 1.3 and each tails by 0.7. Start at even odds (1 to 1) and see H T H H T H H T: five heads, three tails. The odds become 1.3⁵ × 0.7³ ≈ 1.27, so A is only about 56% likely.</p>
          <p>Eight flips, and you are barely better off than at the start.</p>`,
        terms: [
          ['Odds', 'Belief in A ÷ belief in B. Odds of 3 mean A is 3 ÷ (3 + 1) = 75% likely.'],
        ],
        code: 'odds = 1.0                     # A vs B: start even\nfor flip in "HTHHTHHT":\n    odds *= 1.3 if flip == "H" else 0.7\nprint(odds, odds / (1 + odds))  # 1.27…, 0.56…',
        scene: {
          plot: {
            x: [0, 8], y: [0.3, 1], w: 8.5, h: 5, grid: 0,
            xTicks: [0, 2, 4, 6, 8], yTicks: [[0.3, '30%'], [0.5, '50%'], [0.7, '70%'], [0.9, '90%']],
            xLabel: 'flips so far', yLabel: 'belief in A',
            items: [
              { id: 'safe', band: [[0, 8], [0.9, 1]], color: 'green', label: 'safe to accuse', hidden: true },
              { id: 'bel', point: [0, 0.5], color: 'gold', trail: true },
            ],
          },
          flow: [
            { show: 'safe', say: 'Coin A (65%) or coin B (50%)? Start at even odds: 50% for A.' },
            { move: 'bel', to: [1, 0.5652], say: 'Heads: the odds × 1.3. Belief in A rises to 57%.' },
            { move: 'bel', to: [2, 0.4764], say: 'Tails: the odds × 0.7. Down to 48%.' },
            { move: 'bel', to: [3, 0.5419] },
            { move: 'bel', to: [4, 0.606], say: 'Heads, heads: up to 61%…' },
            { move: 'bel', to: [5, 0.5184], say: '…then one tails knocks it back to 52%.' },
            { move: 'bel', to: [6, 0.5832] },
            { move: 'bel', to: [7, 0.6453] },
            { move: 'bel', to: [8, 0.5602], say: 'Eight flips, and only 56%. Nowhere near the 90% line.' },
          ],
        },
      },
      {
        title: 'More flips, sharper picture',
        text: `<p>Why so slow? The share of heads you see <b>wobbles</b> around the coin’s true rate p. Over <i>n</i> flips it usually lands within about 2 × √(p(1 − p) ÷ n) of p.</p>
          <p>For the 50% coin over 10 flips that is ±0.32: anywhere from 18% to 82% heads. The 65% coin’s range overlaps it almost entirely. After 100 flips the ranges are about ±0.1 and only just overlap; by 400 flips they are clearly apart.</p>
          <p>To halve the wobble you need <b>four times</b> the flips. So coins half as far apart need about four times as many flips to tell apart.</p>`,
        scene: {
          plot: {
            x: [0, 1], y: [0, 3], w: 8.5, h: 4.2, grid: 0,
            xTicks: [[0, '0%'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']],
            yTicks: [[1, '50% coin'], [2, '65% coin']], xLabel: 'share of heads',
            items: [
              { id: 'bandB', band: [[0.184, 0.816], [0.7, 1.3]], color: 'teal', hidden: true },
              { id: 'bandA', band: [[0.348, 0.952], [1.7, 2.3]], color: 'gold', hidden: true },
              { id: 'pB', point: [0.5, 1], color: 'teal', hidden: true },
              { id: 'pA', point: [0.65, 2], color: 'gold', hidden: true },
            ],
          },
          flow: [
            { show: ['bandB', 'bandA', 'pB', 'pA'], say: 'After 10 flips, each coin’s share of heads usually lands in its range.' },
            { pulse: ['bandB', 'bandA'], say: 'Huge overlap: 60% heads could easily come from either coin.' },
            { move: ['bandB', 'bandA'], to: [[[0.342, 0.658], [0.7, 1.3]], [[0.499, 0.801], [1.7, 2.3]]], say: '40 flips: four times as many, and each range is half as wide.' },
            { move: ['bandB', 'bandA'], to: [[[0.4, 0.6], [0.7, 1.3]], [[0.555, 0.745], [1.7, 2.3]]], say: '100 flips: the ranges only just overlap.' },
            { move: ['bandB', 'bandA'], to: [[[0.45, 0.55], [0.7, 1.3]], [[0.602, 0.698], [1.7, 2.3]]], say: '400 flips: clearly apart. Now the share of heads points to one coin.' },
            { say: 'Four times the flips, half the wobble.' },
          ],
        },
      },
      {
        title: 'Don’t accuse on an early lead',
        text: `<p>With close suspects, early leads are fragile. Even a fair coin throws 3 or more heads in its first 4 flips almost 1 time in 3, and a run like that makes the 65% coin look guilty.</p>
          <p>Remember what a belief means: a leader at 69% is wrong about 3 times in 10. With four suspects instead of two, belief is spread thinner, and it takes even longer for one to stand clear.</p>
          <p>So budget for many flips, watch the bars as the evidence piles up, and accuse only when one suspect is clearly ahead.</p>`,
        scene: {
          nodes: [
            { id: 'truth', label: 'secretly: the 50% coin', shape: 'note', at: [4.2, 2.2] },
          ],
          plot: {
            x: [0.4, 2.6], y: [0, 1], w: 6, h: 5, at: [-1.6, 0], grid: 0,
            xTicks: [[1, '65% coin'], [2, '50% coin']], yTicks: [[0, '0%'], [0.5, '50%'], [0.9, '90%']], yLabel: 'belief',
            items: [
              { id: 'safe', band: [[0.4, 2.6], [0.9, 1]], color: 'green', label: '90%: accuse', hidden: true },
              { id: 'a', bar: [1, 0.5], color: 'gold', width: 0.6 },
              { id: 'b', bar: [2, 0.5], color: 'teal', width: 0.6 },
            ],
          },
          flow: [
            { pulse: 'truth', say: 'Secretly, the fair 50% coin is being flipped. Both suspects start at 50%.' },
            { move: ['a', 'b'], to: [0.5652, 0.4348], say: 'Heads: the 65% coin edges ahead, 57%.' },
            { move: ['a', 'b'], to: [0.6283, 0.3717], say: 'Heads again: 63%.' },
            { move: ['a', 'b'], to: [0.6872, 0.3128], say: 'A third heads: 69%. Accusing the leader now would be wrong.' },
            { move: ['a', 'b'], to: [0.606, 0.394], say: 'Tails: back to 61%.' },
            { move: ['a', 'b'], to: [0.4297, 0.5703], say: 'Two more tails, and the fair coin takes the lead: 57%.' },
            { move: ['a', 'b'], to: [0.2515, 0.7485], say: 'Four more flips (H, T, T, T): 75%. The right coin, but not yet sure.' },
            { show: 'safe', say: 'Keep flipping until one bar clears 90%. Close coins need patience.' },
          ],
        },
      },
    ],
    check: {
      q: 'Each heads multiplies the odds for suspect A by 2, and each tails multiplies them by 0.5. Starting from even odds (1 to 1), you see H, T, H, H. What are the odds for A now?',
      options: [
        '4 to 1: A is 80% likely',
        '3 to 1: A is 75% likely',
        '8 to 1: A is about 89% likely',
      ],
      answer: 0,
      why: 'Multiply the likelihood ratios: 2 × 0.5 × 2 × 2 = 4. Odds of 4 to 1 mean A is 4 ÷ (4 + 1) = 80% likely.',
    },
  },
};
