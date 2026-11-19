// Lessons for 🔦 Attention Tower. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
const SAMPLE_BARS = ['b1', 'b2', 'b3', 'b4', 'b5'];
const sampleChart = (bars, top) => ({
  x: [0.4, 5.6], y: [0, 80], w: 9, h: 5.2, grid: 20,
  xTicks: [[1, 'hot'], [2, 'sweet'], [3, 'strong'], [4, 'milky'], [5, 'purple']],
  yTicks: [0, 20, 40, 60, 80], yLabel: 'chance %',
  items: [
    { id: 'b1', bar: [1, bars[0]], color: 'gold', label: top },
    { id: 'b2', bar: [2, bars[1]], color: 'orange' },
    { id: 'b3', bar: [3, bars[2]], color: 'teal' },
    { id: 'b4', bar: [4, bars[3]], color: 'green' },
    { id: 'b5', bar: [5, bars[4]], color: 'red' },
  ],
});
const T1 = [48.5, 29.4, 14.6, 6.6, 0.9];

export default {
  'llm-bpe': {
    steps: [
      {
        title: 'LLMs read tokens, not letters',
        text: `<p>Before a language model sees your text, a <b>tokenizer</b> cuts it into <b>tokens</b>: whole words, pieces of words or single characters. Each token has an ID number in the model’s <b>vocabulary</b>, and the model only ever sees those numbers.</p>
          <p>Tokens are also what you pay for. API prices, speed and the size of the <b>context window</b> are all counted in tokens, so a tokenizer that writes common text in fewer tokens saves you money and room.</p>
          <p><b>Byte-pair encoding</b> (BPE) is the usual way to learn that vocabulary from data.</p>`,
        terms: [
          ['Token', 'One piece of text the model reads: “tea”, “pots”, “un”…'],
          ['Vocabulary', 'Every token the tokenizer knows, each with its own ID number.'],
          ['Context window', 'How many tokens the model can read at once.'],
        ],
        scene: {
          nodes: [
            { id: 'text', label: '“teapots are unbreakable”', color: 'white', at: [0, 2.6], w: 6.2 },
            { id: 't1', label: 'tea', sub: 'id 4021', color: 'gold', at: [-5, 0.3], w: 1.7, hidden: true },
            { id: 't2', label: 'pots', sub: 'id 1883', color: 'gold', at: [-3, 0.3], w: 1.7, hidden: true },
            { id: 't3', label: 'are', sub: 'id 527', color: 'teal', at: [-1, 0.3], w: 1.7, hidden: true },
            { id: 't4', label: 'un', sub: 'id 359', color: 'green', at: [1, 0.3], w: 1.7, hidden: true },
            { id: 't5', label: 'break', sub: 'id 9104', color: 'green', at: [3, 0.3], w: 1.7, hidden: true },
            { id: 't6', label: 'able', sub: 'id 481', color: 'green', at: [5, 0.3], w: 1.7, hidden: true },
            { id: 'llm', label: 'LLM', sub: 'sees only the IDs', icon: '🧠', color: 'gold', at: [0, -2.4], w: 3.2 },
          ],
          flow: [
            { pulse: 'text', say: 'The model can’t read letters. A <b>tokenizer</b> cuts the text into tokens first.' },
            { show: ['t1', 't2', 't3'], say: '“teapots” becomes two common pieces, “tea” + “pots”. “are” stays whole.' },
            { show: ['t4', 't5', 't6'], say: 'A longer word splits into familiar pieces: un + break + able.' },
            { pulse: ['t1', 't2', 't3', 't4', 't5', 't6'], say: 'Each token has an ID number in the vocabulary. These IDs are made up.' },
            { from: 't1', to: 'llm', token: '#' },
            { from: 't4', to: 'llm', token: '#' },
            { from: 't6', to: 'llm', token: '#', say: 'The model sees only the IDs: 6 tokens instead of 23 characters.' },
          ],
        },
      },
      {
        title: 'BPE: merge the most frequent pair',
        text: `<p>BPE learns its vocabulary from a <b>corpus</b> (a pile of training text) in a loop:</p>
          <ol>
            <li>Split every word into single characters.</li>
            <li>Count every pair of <b>neighbouring</b> tokens, weighted by how often its word appears: a pair in a word seen 4 times counts 4.</li>
            <li><b>Merge</b> the most frequent pair into one new token, everywhere it appears.</li>
            <li>Recount and repeat.</li>
          </ol>
          <p>Each merge saves exactly one token for every place the pair appeared.</p>`,
        example: '<p>Corpus: tea ×4, team ×3, teach ×2, meat ×1. “e a” is in all four words: 4 + 3 + 2 + 1 = <b>10</b> times. “t e” appears 4 + 3 + 2 = 9 times. So “e a” merges first, and the corpus drops from 38 tokens to 28.</p>',
        code: 'from collections import Counter\ncorpus = {"tea": 4, "team": 3, "teach": 2, "meat": 1}\npairs = Counter()\nfor word, n in corpus.items():\n    for a, b in zip(word, word[1:]):\n        pairs[a + b] += n\nprint(pairs.most_common(2))  # [(\'ea\', 10), (\'te\', 9)]',
        scene: {
          nodes: [
            { id: 'w1', label: 'tea ×4', sub: '[t][e][a]', color: 'white', at: [-3.6, 2.55], w: 3.6 },
            { id: 'w2', label: 'team ×3', sub: '[t][e][a][m]', color: 'white', at: [-3.6, 0.85], w: 3.6 },
            { id: 'w3', label: 'teach ×2', sub: '[t][e][a][c][h]', color: 'white', at: [-3.6, -0.85], w: 3.6 },
            { id: 'w4', label: 'meat ×1', sub: '[m][e][a][t]', color: 'white', at: [-3.6, -2.55], w: 3.6 },
            { id: 'pairs', label: 'pair counts', sub: '…', color: 'gold', at: [3, 1.3], w: 4.6 },
            { id: 'total', label: 'corpus', sub: 'counting…', icon: '🍬', color: 'green', at: [3, -1.7], w: 3.4 },
          ],
          flow: [
            { pulse: ['w1', 'w2', 'w3', 'w4'], say: 'Start with every word split into single characters.' },
            { set: 'total', sub: '38 tokens', say: '4×3 + 3×4 + 2×5 + 1×4 = 38 tokens in all.' },
            { set: 'pairs', sub: 'e a: 10 · t e: 9 · a m: 3', say: 'Count each neighbouring pair, times how often its word appears.' },
            { pulse: 'pairs', say: '“e a” sits in all four words: 4 + 3 + 2 + 1 = 10.' },
            { set: 'w1', sub: '[t][ea]', say: 'Merge it into one new token, <b>everywhere</b> at once.' },
            { set: 'w2', sub: '[t][ea][m]' },
            { set: 'w3', sub: '[t][ea][c][h]' },
            { set: 'w4', sub: '[m][ea][t]' },
            { set: 'total', sub: '28 tokens', say: 'One merge saved 10 tokens: one per place the pair appeared.' },
            { set: 'pairs', sub: 't ea: 9 · ea m: 3 · …', say: 'Then recount. New pairs like “t ea” appear, and the loop repeats.' },
          ],
        },
      },
      {
        title: 'Common words merge first, rare words split',
        text: `<p>Keep merging and each merge saves less, because the most frequent pairs get used up first. In the tea corpus, the first two merges save 19 tokens; the last two save 1 each.</p>
          <p>That is why <b>common words</b> become single tokens early, while <b>rare words</b> stay split into pieces. Real tokenizers stop after a fixed number of merges: GPT-4’s tokenizer has about 100,000 tokens.</p>
          <p>When you choose merges, pick the pair with the <b>biggest count</b> first, and recount after every merge: each merge changes the pairs around it (“t e” is gone once “ea” exists).</p>`,
        scene: {
          plot: {
            x: [0.3, 7.7], y: [0, 10], w: 9.6, h: 5, grid: 0,
            xTicks: [[1, 'e+a'], [2, 't+ea'], [3, 'tea+m'], [4, 'c+h'], [5, 'tea+ch'], [6, 'm+ea'], [7, 'mea+t']],
            yTicks: [0, 5, 10], xLabel: 'merges, in order', yLabel: 'tokens saved',
            items: [
              { id: 'm1', bar: [1, 10], width: 0.6, color: 'gold', label: '10', hidden: true },
              { id: 'm2', bar: [2, 9], width: 0.6, color: 'gold', label: '9', hidden: true },
              { id: 'm3', bar: [3, 3], width: 0.6, color: 'teal', label: '3', hidden: true },
              { id: 'm4', bar: [4, 2], width: 0.6, color: 'teal', label: '2', hidden: true },
              { id: 'm5', bar: [5, 2], width: 0.6, color: 'teal', label: '2', hidden: true },
              { id: 'm6', bar: [6, 1], width: 0.6, color: 'orange', label: '1', hidden: true },
              { id: 'm7', bar: [7, 1], width: 0.6, color: 'orange', label: '1', hidden: true },
            ],
          },
          flow: [
            { show: 'm1', say: 'Merge 1, “e a”: saves 10 tokens.' },
            { show: 'm2', say: 'Merge 2, “t ea”: saves 9. Now <b>tea</b> is a single token.' },
            { show: ['m3', 'm4', 'm5'], say: 'Then team, ch and teach: 3, 2 and 2. The savings shrink fast.' },
            { show: ['m6', 'm7'], say: 'The rare word “meat” is still m + ea + t: two more merges, saving 1 each.' },
            { pulse: ['m1', 'm2'], say: 'Most of the gain comes from the first, most frequent pairs.' },
            { say: '38 tokens → 10 after seven merges: one token per word.' },
          ],
        },
      },
    ],
    check: {
      q: 'A corpus has <code>sing</code> ×6, <code>sang</code> ×2 and <code>song</code> ×1. Which first merge saves the most tokens?',
      options: [
        '“s i”: it starts the most common word',
        '“n g”: it appears 6 + 2 + 1 = 9 times',
        '“i n”: “sing” is the most frequent word',
      ],
      answer: 1,
      why: 'A pair’s count adds up over every word it appears in, times that word’s frequency. “n g” ends all three words, so merging it saves 9 tokens; “s i” and “i n” save only 6.',
    },
  },

  'llm-galaxy': {
    steps: [
      {
        title: 'Words become points in space',
        text: `<p>A model can’t do maths on the word “chai”. So it turns each token into an <b>embedding</b>: a list of numbers, which you can picture as a point in space.</p>
          <p>Nobody picks those numbers by hand. During training, words used in similar sentences get pushed <b>close together</b>, so drinks gather in one region and sports in another.</p>
          <p>Real embeddings have hundreds of numbers (dimensions); the picture uses 2 so you can see it. To find related words, look for the <b>nearest neighbour</b>: the closest point.</p>`,
        terms: [
          ['Embedding', 'A list of numbers that stands for a word, e.g. chai = (1, 3).'],
          ['Nearest neighbour', 'The known point closest to a given point.'],
        ],
        scene: {
          plot: {
            x: [0, 5], y: [0, 4], w: 7.5, h: 6,
            xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 1, 2, 3, 4],
            items: [
              { id: 'chai', point: [1, 3], color: 'gold', label: 'chai', hidden: true },
              { id: 'coffee', point: [2, 3], color: 'gold', label: 'coffee', hidden: true },
              { id: 'lassi', point: [0.6, 2.2], color: 'gold', label: 'lassi', hidden: true },
              { id: 'cricket', point: [4, 1], color: 'green', label: 'cricket', hidden: true },
              { id: 'hockey', point: [3.4, 0.3], color: 'green', label: 'hockey', hidden: true },
              { id: 'link', arrow: [[2.6, 3.6], [2, 3]], head: false, color: 'orange', hidden: true },
              { id: 'q', point: [2.6, 3.6], color: 'orange', label: 'espresso?', hidden: true },
            ],
          },
          flow: [
            { show: ['chai', 'coffee', 'lassi'], say: 'Each word is a point: its embedding, here just 2 numbers.' },
            { show: ['cricket', 'hockey'], say: 'Drinks land close together. Sports land together somewhere else.' },
            { pulse: ['chai', 'coffee', 'lassi'], say: 'Training did this: words used in similar sentences end up close.' },
            { show: 'q', say: 'A new word arrives: <b>espresso</b>. Which known word is nearest?' },
            { show: 'link', say: 'Its nearest neighbour is <b>coffee</b>, 0.85 away. Close points, close meanings.' },
            { mark: 'coffee', ok: true },
          ],
        },
      },
      {
        title: 'Cosine similarity: do they point the same way?',
        text: `<p>Draw each embedding as an arrow from the origin (0, 0). Words with similar meanings point in similar <b>directions</b>.</p>
          <p><b>Cosine similarity</b> measures that: <code>cos = (a·b) ÷ (|a| × |b|)</code>. Here <code>a·b</code> is the <b>dot product</b> (multiply matching numbers, then add) and <code>|a|</code> is the arrow’s length.</p>
          <p>The result runs from 1 (same direction) through 0 (at right angles) to −1 (opposite). Only the angle counts, not the length. Semantic search and RAG often rank results this way.</p>`,
        example: '<p>chai = (1, 3), coffee = (2, 3), cricket = (4, 1).<br>chai·coffee = 1×2 + 3×3 = 11, and √10 × √13 ≈ 11.40, so the cosine is ≈ <b>0.96</b>.<br>chai·cricket = 1×4 + 3×1 = 7, and √10 × √17 ≈ 13.04, so the cosine is ≈ <b>0.54</b>.</p>',
        scene: {
          plot: {
            x: [0, 4.5], y: [0, 3.5], w: 7.2, h: 5.6,
            xTicks: [0, 1, 2, 3, 4], yTicks: [0, 1, 2, 3],
            items: [
              { id: 'chai', arrow: [[0, 0], [1, 3]], color: 'gold', label: 'chai', hidden: true },
              { id: 'coffee', arrow: [[0, 0], [2, 3]], color: 'orange', label: 'coffee', hidden: true },
              { id: 'cricket', arrow: [[0, 0], [4, 1]], color: 'green', label: 'cricket', off: [-0.6, 0.35], hidden: true },
            ],
          },
          flow: [
            { show: 'chai', say: 'Draw each embedding as an arrow from the origin.' },
            { show: ['coffee', 'cricket'], say: 'Similar words point in similar <b>directions</b>.' },
            { set: 'coffee', sub: 'coffee · 0.96', say: 'chai and coffee: (1×2 + 3×3) ÷ (√10 × √13) ≈ 0.96.' },
            { set: 'cricket', sub: 'cricket · 0.54', say: 'chai and cricket: (1×4 + 3×1) ÷ (√10 × √17) ≈ 0.54.' },
            { pulse: 'coffee', say: 'Closer to 1 means more alike. A small angle, a similar meaning.' },
          ],
        },
      },
      {
        title: 'Directions carry meaning',
        text: `<p>In a good embedding space, a <b>direction</b> can mean something. The step from “walk” to “walked” is a past-tense direction, and the same step turns “swim” into roughly “swam”.</p>
          <p>So you can do arithmetic: <code>a − b + c</code>. Subtract the meaning you want to remove, add the one you want instead. The sum rarely lands exactly on a word, so you take the <b>nearest</b> word to it.</p>
          <p>Order doesn’t matter: <code>swim − walk + walked</code> is the same point as <code>swim + (walked − walk)</code>.</p>`,
        example: '<p>walk = (1, 1) and walked = (1, 3), so walked − walk = (0, 2). swim = (4, 1.2), so swim + (0, 2) = (4, 3.2). The nearest word is swam at (4.1, 3.1), only 0.14 away.</p>',
        scene: {
          plot: {
            x: [0, 5], y: [0, 4], w: 7.5, h: 6,
            xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 1, 2, 3, 4],
            items: [
              { id: 'walk', point: [1, 1], color: 'gold', label: 'walk', off: [0, -0.95] },
              { id: 'walked', point: [1, 3], color: 'gold', label: 'walked' },
              { id: 'swim', point: [4, 1.2], color: 'green', label: 'swim', off: [0, -0.95] },
              { id: 'swam', point: [4.1, 3.1], color: 'green', label: 'swam' },
              { id: 'past', arrow: [[1, 1], [1, 3]], color: 'orange', label: 'past tense', off: [1.1, -1.9], hidden: true },
              { id: 'copy', arrow: [[4, 1.2], [4, 3.2]], color: 'orange', label: 'same step', off: [-1.1, -1.9], hidden: true },
              { id: 'comet', point: [4, 1.2], size: 0.3, color: 'orange', hidden: true },
            ],
          },
          flow: [
            { pulse: ['walk', 'walked'], say: 'walk → walked: one step in a “past tense” direction.' },
            { show: 'past', say: 'That step is a vector too: walked − walk = (0, 2).' },
            { show: 'copy', say: 'Add the same step to swim: swim − walk + walked.' },
            { show: 'comet', say: 'Follow the sum from swim…' },
            { move: 'comet', to: [4, 3.2], say: '…it lands at (4, 3.2), not exactly on any word.' },
            { mark: 'swam', ok: true, say: 'The nearest word is <b>swam</b>, just 0.14 away.' },
            { say: 'To swap a meaning: subtract what you don’t want, add what you do.' },
          ],
        },
      },
    ],
    check: {
      q: 'In a word space, the step from <code>cold</code> to <code>colder</code> means “more so”. Where does <code>warm − cold + colder</code> land?',
      options: [
        'Near <code>cold</code>',
        'Near <code>colder</code>',
        'Near <code>warmer</code>',
      ],
      answer: 2,
      why: '<code>colder − cold</code> is the “more so” direction. Adding it to warm moves warm one step that way, so the nearest word is warmer.',
    },
  },

  'llm-attention': {
    steps: [
      {
        title: 'Every word asks, every word answers',
        text: `<p>In “The ball broke the window because it was fragile”, what is “it”? A transformer finds out with <b>attention</b>: each word can look at the other words and borrow their meaning.</p>
          <p>From each token’s embedding, the model computes three vectors:</p>
          <ul>
            <li>a <b>query</b>: what this word is looking for,</li>
            <li>a <b>key</b>: what this word offers, so others can find it,</li>
            <li>a <b>value</b>: the information it hands over when chosen.</li>
          </ul>
          <p>The query of “it” is compared with every key. Good matches pass on more of their value.</p>`,
        terms: [
          ['Query', 'What a word is searching for, like the words you type into a search box.'],
          ['Key', 'How a word can be found, like the title on a book’s spine.'],
          ['Value', 'What a word passes on, like the book’s contents.'],
        ],
        scene: {
          nodes: [
            { id: 'sent', label: 'The ball broke the window\nbecause it was fragile.', shape: 'note', at: [0, 3], w: 6, h: 1.1 },
            { id: 'ball', label: 'ball', sub: 'key + value', icon: '⚽', color: 'white', at: [-4.2, 0.6], w: 2.6 },
            { id: 'window', label: 'window', sub: 'key + value', icon: '🪟', color: 'white', at: [0, 0.6], w: 2.6 },
            { id: 'it', label: 'it', sub: 'query', icon: '🔦', color: 'orange', at: [4.2, 0.6], w: 2.6 },
            { id: 'out', label: 'new “it”', sub: 'mostly “window”', color: 'green', at: [4.2, -2.2], w: 3, hidden: true },
          ],
          flow: [
            { pulse: 'sent', say: 'What does <b>it</b> mean here? Attention lets “it” look at the other words.' },
            { pulse: 'it', say: '“it” sends out a <b>query</b>: what am I looking for?' },
            { pulse: ['ball', 'window'], say: 'Every word offers a <b>key</b> (what it is) and a <b>value</b> (what it carries).' },
            { from: 'it', to: 'ball', token: '?', say: 'The query is compared with each key…' },
            { mark: 'ball', ok: false, say: 'ball: a weak match.' },
            { from: 'it', to: 'window', token: '?' },
            { mark: 'window', ok: true, say: 'window: a strong match. Fragile things are the ones that break.' },
            { from: 'window', to: 'out', token: 'v', say: 'Strong matches hand over most of their <b>value</b>.' },
            { show: 'out', say: 'Now “it” carries the meaning of “window”.' },
          ],
        },
      },
      {
        title: 'The score is a dot product',
        text: `<p>How well does a query <b>q</b> match a key <b>k</b>? Take their <b>dot product</b>: multiply matching numbers and add them up, <code>q·k = q₁k₁ + q₂k₂ + …</code>.</p>
          <p>It is large when the two arrows point the <b>same way</b>, zero when they are at right angles, and negative when they point opposite ways.</p>
          <p>So the model never looks words up by name. The query points somewhere, and whichever keys line up with it get the highest scores. Training learns queries and keys that line up for useful pairs, such as a pronoun and its noun.</p>`,
        terms: [
          ['q₁, k₁', 'The first number of q and of k; q₂, k₂ are the second, and so on.'],
        ],
        scene: {
          plot: {
            x: [-2.5, 2.5], y: [-1, 2.5], w: 8, h: 5.6,
            xTicks: [-2, 0, 2], yTicks: [-1, 0, 1, 2],
            items: [
              { id: 'kw', arrow: [[0, 0], [1, 0.5]], color: 'green', label: 'window', off: [0.3, -0.45] },
              { id: 'kb', arrow: [[0, 0], [-0.5, 1]], color: 'teal', label: 'ball' },
              { id: 'kv', arrow: [[0, 0], [-1, -0.5]], color: 'grey', label: 'was' },
              { id: 'q', arrow: [[0, 0], [-2, 1]], color: 'orange', thick: 0.09, label: 'q of “it”', off: [0, 0.35] },
            ],
          },
          flow: [
            { pulse: 'q', say: 'The query of “it” is q = (−2, 1). Each word’s key is another arrow.' },
            { set: 'kb', sub: 'ball: 2', say: 'ball’s key points nearly the same way: (−2)(−0.5) + (1)(1) = 2.' },
            { set: 'kw', sub: 'window: −1.5', say: 'window’s key points away: (−2)(1) + (1)(0.5) = −1.5.' },
            { move: 'q', to: [0, 2.24], say: 'Now the query turns…' },
            { move: 'q', to: [2, 1], say: '…until it points along window’s key.' },
            { set: 'kw', sub: 'window: 2.5', say: 'Same direction, biggest score: (2)(1) + (1)(0.5) = 2.5.' },
            { set: 'kb', sub: 'ball: 0', say: 'At right angles: (2)(−0.5) + (1)(1) = 0.' },
            { set: 'kv', sub: 'was: −2.5', say: 'Opposite way: a negative score, −2.5.' },
          ],
        },
      },
      {
        title: 'Softmax turns scores into weights',
        text: `<p>Scores become weights in two moves. First divide each score by <b>√d</b>, where d is how many numbers each vector has. Long vectors give big dot products, and this keeps them in a gentle range.</p>
          <p>Then <b>softmax</b>: raise e (≈ 2.718) to each scaled score and divide by the total. Every weight is positive, and they add up to 1.</p>
          <p>The output for “it” is each value times its weight, added up. The weights are shared, so a rival key pointing a similar way takes a slice too: to focus on one word, aim the query along its key and away from the rest.</p>`,
        example: '<p>Say d = 4, so √d = 2, and the raw scores for ball, window and was are 2, 6 and 0. Scaled: 1, 3, 0. Then e¹ ≈ 2.72, e³ ≈ 20.09, e⁰ = 1, total ≈ 23.80. Weights: ball 11.4%, window 84.4%, was 4.2%.</p>',
        terms: [
          ['Attention head', 'One set of query, key and value maps. A layer runs many heads, each learning its own links, such as pronoun → noun.'],
        ],
        scene: {
          plot: {
            x: [0.4, 3.6], y: [0, 100], w: 7, h: 5, grid: 25,
            xTicks: [[1, 'ball'], [2, 'window'], [3, 'was']], yTicks: [0, 25, 50, 75, 100], yLabel: 'attention %',
            items: [
              { id: 'b1', bar: [1, 33.3], width: 0.6, color: 'teal' },
              { id: 'b2', bar: [2, 33.3], width: 0.6, color: 'green', label: '33.3%' },
              { id: 'b3', bar: [3, 33.3], width: 0.6, color: 'grey' },
            ],
          },
          nodes: [
            { id: 'out', label: 'new “it”', sub: 'Σ weight × value', icon: '🔦', color: 'orange', at: [5.8, -0.5], w: 2.8 },
          ],
          flow: [
            { pulse: ['b1', 'b2', 'b3'], say: 'Equal scores give equal weights: one third each.' },
            { move: ['b1', 'b2', 'b3'], to: [11.4, 84.4, 4.2], say: 'Scaled scores 1, 3 and 0 give 11.4%, 84.4% and 4.2%.' },
            { set: 'b2', sub: '84.4%', say: 'All positive, adding up to 100%. Even “was” keeps a little.' },
            { move: ['b1', 'b2', 'b3'], to: [1.8, 98, 0.2], say: 'Skip the ÷√d and the raw scores 2, 6, 0 give window 98%.' },
            { set: 'b2', sub: '98.0%', say: 'Nearly all-or-nothing: too spiky for the model to learn well.' },
            { move: ['b1', 'b2', 'b3'], to: [11.4, 84.4, 4.2], say: 'Dividing by √d keeps the weights soft.' },
            { set: 'b2', sub: '84.4%' },
            { from: 'b2', to: 'out', token: 'v', say: 'Each word hands over its value, scaled by its weight…' },
            { from: 'b1', to: 'out', token: 'v' },
            { set: 'out', sub: 'mostly “window”', say: '…so the new “it” is mostly “window”.' },
          ],
        },
      },
    ],
    check: {
      q: 'Three words get scaled scores of 2, 2 and 0. What weights does softmax give them?',
      options: [
        'About 47%, 47% and 6%',
        '50%, 50% and 0%: a score of 0 gets nothing',
        'One third each: softmax always shares equally',
      ],
      answer: 0,
      why: 'e² ≈ 7.39 for each of the first two and e⁰ = 1 for the third, total ≈ 15.78. So each of the first two gets 7.39 ÷ 15.78 ≈ 47% and the third 1 ÷ 15.78 ≈ 6%: softmax never gives exactly zero.',
    },
  },

  'llm-sampling': {
    steps: [
      {
        title: 'From logits to probabilities',
        text: `<p>An LLM writes one token at a time. For the next token it gives every token in its vocabulary a score called a <b>logit</b>: any number, where bigger means more likely.</p>
          <p><b>Softmax</b> turns logits into probabilities: raise e (≈ 2.718) to each logit, then divide by the total. Every token now has a chance, and the chances add up to 1.</p>
          <p>Then one token is <b>sampled</b>: picked at random, following those odds. It joins the text, and the loop runs again for the next token.</p>`,
        example: '<p>“My chai is too ____”. Logits: hot 2.0, sweet 1.5, strong 0.8, milky 0, purple −2.0.<br>e<sup>2.0</sup> ≈ 7.39, e<sup>1.5</sup> ≈ 4.48, e<sup>0.8</sup> ≈ 2.23, e<sup>0</sup> = 1, e<sup>−2.0</sup> ≈ 0.14. Total ≈ 15.23.<br>So hot gets 7.39 ÷ 15.23 ≈ <b>48.5%</b>, then sweet 29.4%, strong 14.6%, milky 6.6% and purple 0.9%.</p>',
        terms: [
          ['Logit', 'The raw score for one token. Any number; only the differences between logits matter.'],
          ['Sampling', 'Picking the next token at random, using the probabilities as the odds.'],
        ],
        scene: {
          nodes: [
            { id: 'prompt', label: '“My chai is too…”', icon: '☕', color: 'white', at: [-4.6, 1.8], w: 3.8 },
            { id: 'llm', label: 'LLM', icon: '🧠', color: 'gold', at: [0, 1.8], w: 2.2 },
            { id: 'logits', label: 'logits', sub: 'hot 2.0 · sweet 1.5 · …', color: 'teal', at: [4.6, 1.8], w: 3.8 },
            { id: 'soft', label: 'softmax', sub: 'e to each, ÷ total', color: 'blue', at: [4.6, -1.6], w: 3.8 },
            { id: 'probs', label: 'probabilities', sub: 'hot 48.5% · sweet 29.4%…', color: 'green', at: [0, -1.6], w: 4.4 },
            { id: 'pick', label: 'hot', sub: 'sampled', icon: '🎲', color: 'orange', at: [-4.6, -1.6], w: 2.4 },
          ],
          links: [
            { from: 'prompt', to: 'llm' },
            { from: 'llm', to: 'logits' },
            { from: 'logits', to: 'soft' },
            { from: 'soft', to: 'probs' },
            { from: 'probs', to: 'pick' },
          ],
          flow: [
            { from: 'prompt', to: 'llm', token: '☕', say: 'The prompt goes in. The model scores every token in its vocabulary.' },
            { from: 'llm', to: 'logits', token: 'z', say: 'Each score is a <b>logit</b>: any number, bigger means more likely.' },
            { from: 'logits', to: 'soft', token: 'eᶻ', say: '<b>Softmax</b> raises e to each logit, then divides by the total.' },
            { from: 'soft', to: 'probs', token: '%', say: 'Now every token has a probability, and they add up to 100%.' },
            { from: 'probs', to: 'pick', token: '🎲', say: 'One token is <b>sampled</b>: picked at random, following those odds.' },
            { from: 'pick', to: 'prompt', token: 'hot', say: '“hot” joins the text, and the loop runs again for the next token.' },
            { mark: 'pick', ok: true },
          ],
        },
      },
      {
        title: 'Temperature: sharper or flatter odds',
        text: `<p><b>Temperature</b> (T) divides every logit before softmax: <code>softmax(logits / T)</code>.</p>
          <ul>
            <li><b>T below 1</b> stretches the gaps between logits. The top token grows and the rest shrink: sharper, more predictable.</li>
            <li><b>T = 1</b> keeps the model’s own odds.</li>
            <li><b>T above 1</b> squeezes the gaps. The odds flatten, and unlikely tokens get a real chance.</li>
          </ul>
          <p>As T gets close to 0, the top token takes almost everything (99.3% for “hot” at T = 0.1). The limit is <b>greedy</b> decoding: always pick the top token, so you get the same answer every time. Temperature never changes the <b>order</b> of the tokens.</p>`,
        scene: {
          plot: sampleChart(T1, '48.5%'),
          flow: [
            { pulse: 'b1', say: '<b>T = 1</b>: the model’s own odds. hot leads with 48.5%.' },
            { move: SAMPLE_BARS, to: [67.7, 24.9, 6.1, 1.2, 0.02], say: '<b>T = 0.5</b>: logits doubled to 4, 3, 1.6, 0, −4. The gaps grow.' },
            { set: 'b1', sub: '67.7%', say: 'hot jumps to 67.7%, and purple almost vanishes.' },
            { move: SAMPLE_BARS, to: [35.3, 27.5, 19.4, 13, 4.8], say: '<b>T = 2</b>: logits halved to 1, 0.75, 0.4, 0, −1. The gaps shrink.' },
            { set: 'b1', sub: '35.3%', say: 'hot falls to 35.3%, and even purple gets 4.8%.' },
            { move: SAMPLE_BARS, to: T1, say: 'The order never changes. Temperature only stretches or squeezes the gaps.' },
            { set: 'b1', sub: '48.5%' },
          ],
        },
      },
      {
        title: 'Top-p: keep the nucleus, cut the tail',
        text: `<p><b>Top-p</b> (nucleus sampling) removes the long tail of unlikely tokens. With p = 0.9:</p>
          <ol>
            <li>Sort the tokens from most to least likely.</li>
            <li>Add up their probabilities from the top, and stop as soon as the total reaches p.</li>
            <li>Keep that smallest set; every other token gets 0.</li>
            <li><b>Renormalise</b>: divide each kept probability by the kept total, so they add up to 1 again.</li>
          </ol>
          <p>When the model is sure, a few tokens reach p and top-p keeps few. When it is unsure, it keeps more. Top-p = 1 keeps everything.</p>`,
        code: 'import numpy as np\np = np.array([0.485, 0.294, 0.146, 0.066, 0.009])\nkeep = np.cumsum(p) - p < 0.9   # total before it < p\nq = np.where(keep, p, 0)\nprint(q / q.sum())   # ≈ [0.52 0.32 0.16 0 0]',
        scene: {
          plot: {
            ...sampleChart(T1, '48.5%'),
            items: [
              { id: 'keep', band: [[0.45, 3.55], [0, 72]], color: 'mint', label: 'kept: 92.5%', hidden: true },
              ...sampleChart(T1, '48.5%').items,
            ],
          },
          flow: [
            { pulse: SAMPLE_BARS, say: 'Top-p = 0.9. The tokens are already sorted, most likely first.' },
            { show: 'keep', say: 'Add from the top: 48.5%, 77.9%, 92.5%. That passes 90%, so stop.' },
            { move: ['b4', 'b5'], to: [0, 0], say: 'milky and purple are outside the nucleus: set to 0.' },
            { mark: 'b4', ok: false },
            { mark: 'b5', ok: false },
            { move: ['b1', 'b2', 'b3'], to: [52.4, 31.8, 15.8], say: '<b>Renormalise</b>: divide each by 0.925, so the three add up to 100%.' },
            { set: 'b1', sub: '52.4%', say: 'hot: 48.5 ÷ 0.925 ≈ 52.4%. Sampling now picks only from these three.' },
          ],
        },
      },
      {
        title: 'Both dials: temperature first, then top-p',
        text: `<p>Samplers usually apply temperature <b>first</b>, then top-p on the new probabilities. So the two dials interact:</p>
          <ul>
            <li>Low T piles probability onto the top tokens, so the total reaches p sooner and top-p keeps <b>fewer</b> tokens.</li>
            <li>High T spreads it out, so top-p needs <b>more</b> tokens to reach p.</li>
          </ul>
          <p>Choose the pair for the job. For code, maths or pulling data into JSON, use a low T (or greedy): one reliable answer. For stories or brainstorming, use a normal or higher T for variety, plus a top-p cut to keep nonsense out.</p>`,
        scene: {
          plot: sampleChart([52.4, 31.8, 15.8, 0, 0], '52.4%'),
          flow: [
            { pulse: ['b1', 'b2', 'b3'], say: 'Top-p stays at 0.9. At <b>T = 1</b>, three tokens survive.' },
            { move: SAMPLE_BARS, to: [73.1, 26.9, 0, 0, 0], say: '<b>T = 0.5</b>, then top-p: hot and sweet already make 92.6%. Only two survive.' },
            { set: 'b1', sub: '73.1%' },
            { move: SAMPLE_BARS, to: [37.1, 28.9, 20.4, 13.6, 0], say: '<b>T = 2</b>: flatter odds. It takes four tokens to reach 90%, so milky returns.' },
            { set: 'b1', sub: '37.1%' },
            { mark: 'b5', ok: false, say: 'purple is still cut: the four above it already pass 90%.' },
            { say: 'Low T for one reliable answer. Higher T plus top-p for variety without nonsense.' },
          ],
        },
      },
    ],
    check: {
      q: 'After temperature, four tokens have probabilities A 0.60, B 0.25, C 0.10 and D 0.05. With top-p = 0.8, what does the model sample from?',
      options: [
        'Only A: it is the only token above 0.5',
        'A, B and C: together they make 0.95',
        'All four, each multiplied by 0.8',
        'A and B, renormalised to about 71% and 29%',
      ],
      answer: 3,
      why: 'From the top: 0.60, then 0.60 + 0.25 = 0.85, which reaches 0.8, so stop. Dividing by 0.85 gives A ≈ 0.71 and B ≈ 0.29.',
    },
  },
};
