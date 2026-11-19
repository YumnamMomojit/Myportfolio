// Lessons for 📚 Library of Retrieval. Each level's lesson is read before its challenge: steps of
// explanation, each with an animated 3D scene (see shared/lesson.js), then a quick check.
export default {
  'rag-pipeline': {
    steps: [
      {
        title: 'Why models need your documents',
        text: `<p>A language model only knows what was in its training data. It has never seen your company wiki, your housing society’s rule book or last week’s price list. Ask about them and it may <b>guess</b>, fluently and confidently.</p>
          <p><b>Retrieval-augmented generation (RAG)</b> works like an open-book exam. Before the model answers, your app <b>retrieves</b> the passages most relevant to the question from your own documents and puts them in the prompt. The model answers from that text and <b>cites</b> it.</p>
          <p>No retraining is needed: update a document, and the very next answer uses it.</p>`,
        terms: [
          ['RAG', 'Retrieval-augmented generation: look up relevant text first, then generate the answer from it.'],
          ['Hallucination', 'A fluent, confident statement that no source backs up.'],
        ],
        scene: {
          nodes: [
            { id: 'user', label: 'Resident', icon: '🙋', color: 'white', at: [-5.4, 1.2] },
            { id: 'llm', label: 'Chat model', sub: 'never saw your rules', icon: '🧠', color: 'gold', at: [-1, 1.2], w: 3.2 },
            { id: 'docs', label: 'Society rules', sub: '42 pages', icon: '📚', color: 'teal', at: [-1, -2], w: 3.2, hidden: true },
            { id: 'guess', label: '“6 am to 10 pm”', shape: 'note', at: [4.4, 1.9], hidden: true },
            { id: 'good', label: '“5:30 am to 9 pm (Rule 12)”', shape: 'note', at: [4.4, -0.6], hidden: true },
          ],
          links: [{ from: 'user', to: 'llm' }, { from: 'docs', to: 'llm' }],
          flow: [
            { from: 'user', to: 'llm', token: '❓', say: 'A resident asks the society’s chatbot: “When does the gym open?”' },
            { show: 'guess', say: 'The model never read the society’s rules, so it guesses.' },
            { mark: 'guess', ok: false, say: 'Fluent, confident and wrong: a <b>hallucination</b>.' },
            { show: 'docs', say: 'With <b>RAG</b>, the app first searches the society’s own documents.' },
            { from: 'docs', to: 'llm', token: '📄', say: 'It pastes the matching passage, Rule 12, into the prompt.' },
            { show: 'good', say: 'Now the model answers from that text, and says where it found it.' },
            { mark: 'good', ok: true, say: 'Correct, up to date, and anyone can check it.' },
          ],
        },
      },
      {
        title: 'Offline: build the index first',
        text: `<p>RAG has two halves. The first runs <b>offline</b>: once, before any question arrives, and again whenever the documents change.</p>
          <ol>
            <li><b>Load</b>: read each file (PDF, web page, wiki) into plain text.</li>
            <li><b>Chunk</b>: cut the text into passages of a few hundred words, often with a little overlap, so no sentence loses its context.</li>
            <li><b>Embed</b>: an embedding model turns every chunk into a vector. Similar meanings get nearby vectors.</li>
            <li><b>Store</b>: save each vector, with its chunk’s text and source, in a vector index.</li>
          </ol>
          <p>Each step can fail quietly. A scanned PDF can load as empty text, and a chunk saved without its source can never be cited.</p>`,
        terms: [
          ['Chunk', 'A short passage cut from a document: the unit you search, retrieve and cite.'],
          ['Embedding', 'A list of numbers that captures a text’s meaning. Similar texts get nearby vectors.'],
          ['Vector index', 'A store that quickly finds the vectors nearest to a query vector.'],
        ],
        scene: {
          zones: [{ label: 'offline: once, before any question', at: [0, 0.1], w: 14, h: 3.8, color: 'mint' }],
          nodes: [
            { id: 'files', label: 'Load', sub: 'rules, notices, minutes', icon: '📄', color: 'white', at: [-5.1, -0.4] },
            { id: 'chunk', label: 'Chunk', sub: '≈ 300 words each', icon: '✂️', color: 'gold', at: [-1.7, -0.4] },
            { id: 'embed', label: 'Embed', sub: 'text → vector', icon: '🧮', color: 'teal', at: [1.7, -0.4] },
            { id: 'store', label: 'Store', sub: 'vector index', icon: '🗄️', color: 'green', shape: 'db', at: [5.1, -0.4] },
          ],
          links: [{ from: 'files', to: 'chunk' }, { from: 'chunk', to: 'embed' }, { from: 'embed', to: 'store' }],
          flow: [
            { pulse: 'files', say: '<b>Load</b>: read every file as plain text. A scanned PDF may come out empty.' },
            { from: 'files', to: 'chunk', token: '📄', say: '<b>Chunk</b>: cut the text into passages of a few hundred words.' },
            { set: 'chunk', sub: '180 chunks', say: 'Too big and topics blur together. Too small and a rule loses its context.' },
            { from: 'chunk', to: 'embed', token: '🧩', say: '<b>Embed</b>: a model turns every chunk into a vector that captures its meaning.' },
            { from: 'embed', to: 'store', token: '🔢', say: '<b>Store</b>: save each vector with its text and source, for citations later.' },
            { set: 'store', sub: '180 vectors', say: 'The index is ready <b>before</b> anyone asks. Rebuild it when documents change.' },
          ],
        },
      },
      {
        title: 'Online: retrieve, re-rank, answer',
        text: `<p>The second half runs <b>online</b>, for every question, in real time:</p>
          <ol>
            <li>Turn the question into a vector with the <b>same</b> embedding model, then fetch the <b>k</b> chunks whose vectors are nearest: the <b>top-k</b>.</li>
            <li>A <b>re-ranker</b>, a slower but sharper model, reads the question with each fetched chunk and puts them in a better order.</li>
            <li>The LLM gets the best few chunks in its prompt and writes the answer, citing which chunk said what.</li>
          </ol>
          <p>A re-ranker only reorders what retrieval fetched, and the LLM only sees what reaches its prompt. So measure retrieval on its own, with <b>recall@k</b>.</p>`,
        terms: [
          ['Top-k', 'The k chunks whose vectors are closest to the question’s vector.'],
          ['Re-ranker', 'A model that scores each (question, chunk) pair directly: slower than vector search, but more accurate.'],
          ['Recall@k', 'How often the chunk holding the answer is among the k fetched.'],
        ],
        scene: {
          plot: {
            x: [0, 6], y: [0, 5], at: [-3.7, 0], w: 6, h: 5, grid: 0, xLabel: 'meaning space (a 2D sketch)',
            items: [
              { id: 'g1', point: [5.1, 3.9], color: 'green', label: 'gym hours' },
              { id: 'g2', point: [2.9, 4.2], color: 'green', label: 'gym rules' },
              { id: 'p1', point: [5.2, 1.7], color: 'orange', label: 'pool hours' },
              { id: 'fees', point: [1.2, 3.4], color: 'teal', label: 'fees' },
              { id: 'park', point: [1, 1], color: 'teal', label: 'parking' },
              { id: 'q', point: [3.9, 2.8], icon: '❓', label: 'your question', hidden: true },
            ],
          },
          nodes: [
            { id: 'rr', label: 'Re-ranker', sub: 'reads each pair', icon: '🧐', color: 'gold', at: [2.2, 1.4], w: 3 },
            { id: 'llm', label: 'LLM', sub: 'writes the answer', icon: '🧠', color: 'teal', at: [2.2, -1.4], w: 3 },
            { id: 'ans', label: '“Opens 5:30 am [Rule 12]”', shape: 'note', at: [2.2, -3], hidden: true },
          ],
          links: [{ from: 'rr', to: 'llm' }],
          flow: [
            { show: 'q', say: 'The question is embedded with the <b>same</b> model, so it lands among the chunks.' },
            { pulse: ['g1', 'p1', 'g2'], say: 'Retrieval fetches the <b>top-k</b>: the k nearest chunks. Here k = 3.' },
            { from: 'q', to: 'rr', token: '📄📄📄', say: 'The three go to a <b>re-ranker</b>, which reads the question with each one.' },
            { set: 'rr', sub: 'gym hours first', say: 'It reorders them: gym hours first, pool hours last. It can’t add new ones.' },
            { from: 'rr', to: 'llm', token: '📑', say: 'The best chunks go into the prompt, each with its source.' },
            { show: 'ans', say: 'The model answers from them and cites where each fact came from.' },
            { mark: 'ans', ok: true },
            { pulse: 'g1', say: 'Had this chunk missed the top-k, no later step could bring it back.' },
          ],
        },
      },
    ],
    check: {
      q: 'Your RAG bot for a bank’s FAQ gives wrong answers. The logs show that for most failing questions, the chunk with the answer is not in the top-5. What should you fix first?',
      options: [
        'Switch to a bigger, smarter LLM for writing the answers',
        'Add a re-ranker after retrieval',
        'Retrieval itself (chunking, the embedding model or k), since the answer never reaches the LLM',
      ],
      answer: 2,
      why: 'A re-ranker only reorders the chunks already fetched, and the LLM only sees what reaches its prompt. If the right chunk isn’t in the top-k, fix retrieval first.',
    },
  },

  'rag-hybrid': {
    steps: [
      {
        title: 'Two ways to search: words and meaning',
        text: `<p>Retrieval can match a question to documents in two ways.</p>
          <ul>
            <li><b>Keyword search</b> scores each document by the words it shares with the query. The classic formula, <b>BM25</b>, weights <b>rare</b> words most, so an exact code, name or part number finds its page at once.</li>
            <li><b>Dense search</b> compares embeddings, so it matches <b>meaning</b>: “mediclaim” finds the health insurance page even though that word never appears there.</li>
          </ul>
          <p>Each fails where the other shines. Keywords miss paraphrases. Embeddings blur exact codes and numbers: to them, “80C” and “80D” look almost alike.</p>`,
        example: '<p>A tax help site has three pages: <b>80C</b> (saving tax on investments), <b>80D</b> (health insurance premiums) and <b>late filing fees</b>. Query A is the bare code “80D”. Query B is “How can I save tax on my mediclaim premium?”</p>',
        terms: [
          ['BM25', 'A keyword score: more shared words, and rarer ones, score higher. Raw scores have no fixed top.'],
          ['Dense search', 'Search by embedding similarity: the document vectors nearest the query’s vector win.'],
        ],
        scene: {
          nodes: [
            { id: 'qa', label: '“80D”', sub: 'query A', color: 'white', at: [-5.2, 1.9], w: 2.6 },
            { id: 'qb', label: '“save tax on mediclaim?”', sub: 'query B', color: 'white', at: [-5.2, -1.9], w: 3.8 },
            { id: 'kw', label: 'Keyword: BM25', sub: 'shared words', icon: '🔤', color: 'gold', at: [-0.6, 1.9], w: 3.2 },
            { id: 'dn', label: 'Dense: embeddings', sub: 'shared meaning', icon: '🧭', color: 'teal', at: [-0.6, -1.9], w: 3.4 },
            { id: 'd1', label: '80C: saving tax', color: 'white', at: [4.4, 2.4], w: 4 },
            { id: 'd2', label: '80D: health insurance', color: 'white', at: [4.4, 0], w: 4 },
            { id: 'd3', label: 'Late filing fees', color: 'white', at: [4.4, -2.4], w: 4 },
          ],
          flow: [
            { from: 'qa', to: 'kw', token: '🔤', say: 'Query A is a bare code. Keyword search looks for that exact word.' },
            { from: 'kw', to: 'd2', token: '✓', color: 'green', say: 'Only one page contains “80D”, and BM25 finds it at once.' },
            { from: 'qa', to: 'dn', token: '🧭', say: 'Dense search turns the query into a vector and finds the nearest page.' },
            { from: 'dn', to: 'd1', token: '✗', color: 'red', say: 'But to an embedding, “80C” and “80D” look nearly the same. Wrong page.' },
            { from: 'qb', to: 'kw', token: '🔤', say: 'Query B, about saving tax on a mediclaim premium, is a paraphrase.' },
            { from: 'kw', to: 'd1', token: '✗', color: 'red', say: 'Keywords match “save” and “tax” on the 80C page. Wrong again.' },
            { from: 'qb', to: 'dn', token: '🧭' },
            { from: 'dn', to: 'd2', token: '✓', color: 'green', say: 'Dense search knows mediclaim means health insurance: the right page.' },
            { pulse: ['kw', 'dn'], say: 'Each search fails exactly where the other one shines.' },
          ],
        },
      },
      {
        title: 'Blend the two scores with α',
        text: `<p><b>Hybrid search</b> runs both searches and blends their scores. First put both on the same <b>0–1 scale</b>, for example by dividing each BM25 score by the top one, or BM25’s big raw numbers would swamp the dense scores. Then, for each document:</p>
          <p><code>score = α·dense + (1 − α)·BM25</code></p>
          <p><b>α</b> (alpha) is a number from 0 to 1 that sets the mix. <b>α = 0</b> is pure keyword search; <b>α = 1</b> is pure dense search. The highest blended score is fetched.</p>`,
        example: '<p>Query A, “80D”. BM25: 80C 0, 80D 1, late fees 0. Dense: 0.8, 0.6, 0.2. At α = 0.7, the 80D page scores 0.7 × 0.6 + 0.3 × 1 = <b>0.72</b>, the 80C page 0.7 × 0.8 = 0.56 and late fees 0.14.</p>',
        terms: [['α (alpha)', 'The weight on the dense score. The BM25 score gets the rest, 1 − α.']],
        scene: {
          plot: {
            x: [0, 4], y: [0, 1.2], at: [-1.8, 0], w: 7.6, h: 5, grid: 0.5,
            xTicks: [[1, '80C'], [2, '80D'], [3, 'late fees']], yTicks: [0, 0.5, 1],
            xLabel: 'query A: “80D”', yLabel: 'blended score',
            items: [
              { id: 'b1', bar: [1, 0], width: 0.6, color: 'orange' },
              { id: 'b2', bar: [2, 1], width: 0.6, color: 'green' },
              { id: 'b3', bar: [3, 0], width: 0.6, color: 'teal' },
            ],
          },
          nodes: [
            { id: 'mix', label: 'Blend', sub: 'α = 0: keywords', icon: '🎚️', color: 'gold', at: [4.6, 0.6], w: 2.8 },
            { id: 'f', label: 'α·dense + (1 − α)·BM25', shape: 'note', at: [4.6, -1.5] },
          ],
          flow: [
            { pulse: 'mix', say: 'Query A, “80D”. Start at <b>α = 0</b>: only the keyword scores count.' },
            { pulse: 'b2', say: 'Only the 80D page contains “80D”: it scores 1, the others 0.' },
            { set: 'mix', sub: 'α = 1: meaning', say: 'Slide to <b>α = 1</b>: now only the dense scores count.' },
            { move: ['b1', 'b2', 'b3'], to: [0.8, 0.6, 0.2], say: 'Dense: 80C 0.8, 80D 0.6. The embedding blurs the code: wrong page!' },
            { set: 'mix', sub: 'α = 0.7: both', say: 'At <b>α = 0.7</b>, each score is 0.7 × dense + 0.3 × BM25.' },
            { move: ['b1', 'b2', 'b3'], to: [0.56, 0.72, 0.14], say: '80D: 0.7 × 0.6 + 0.3 × 1 = 0.72. 80C: 0.7 × 0.8 = 0.56.' },
            { mark: 'b2', ok: true, say: 'The blend keeps the exact match and still uses meaning.' },
          ],
        },
      },
      {
        title: 'Tune α on every kind of query',
        text: `<p>To choose α, test it on real questions of every kind: codes, names, paraphrases, vague ones. For each query, track its <b>lead</b>: the right document’s blended score minus the best wrong one’s. A positive lead means the right document is fetched.</p>
          <p>Code-like queries want a <b>small</b> α; paraphrases want a <b>large</b> one. Each extreme fails one kind, so the winning α usually sits somewhere in the <b>middle</b>, where every kind still leads. There is no universal value: tune it on your own queries.</p>`,
        example: '<p>Query B’s scores. BM25: 80C 1 (it matches “save” and “tax”), 80D 0.5 (“premium”). Dense: 0.4 and 0.9. So 80D scores 0.5 + 0.4α and 80C scores 1 − 0.6α: a lead of α − 0.5.</p>',
        terms: [['Lead', 'The right document’s score minus the best wrong document’s. Positive means a correct fetch.']],
        scene: {
          plot: {
            x: [0, 1], y: [-0.6, 1], w: 8.5, h: 5.2, grid: 0.5,
            xTicks: [0, 0.5, [0.833, '0.83'], 1], yTicks: [-0.5, 0, 0.5, 1],
            xLabel: 'α (0 = keywords, 1 = meaning)', yLabel: 'lead of the right page',
            items: [
              { id: 'la', curve: (a) => 1 - 1.2 * a, color: 'green', label: 'A: “80D”', off: [-0.7, -0.9], hidden: true },
              { id: 'lb', curve: (a) => a - 0.5, color: 'gold', label: 'B: mediclaim', off: [-0.9, 0], hidden: true },
              { id: 'both', band: [[0.5, 0.833], [0, 1]], color: 'green', label: 'both right', hidden: true },
              { id: 'pick', point: [0.7, 0], color: 'orange', label: 'α = 0.7', off: [0, -1], hidden: true },
            ],
          },
          flow: [
            { show: 'la', say: 'Query A’s <b>lead</b> is 1 − 1.2α. Above 0, the 80D page is fetched.' },
            { pulse: 'la', say: 'Past α ≈ 0.83 it sinks below 0: too much meaning loses the code.' },
            { show: 'lb', say: 'Query B’s lead is α − 0.5. Keywords alone fetch the wrong page.' },
            { pulse: 'lb', say: 'It only climbs above 0 past α = 0.5: the paraphrase needs meaning.' },
            { show: 'both', say: 'Between 0.5 and 0.83, <b>both</b> queries fetch the right page.' },
            { show: 'pick', say: 'So pick α inside that window, such as 0.7. Neither extreme works.' },
            { mark: 'pick', ok: true },
          ],
        },
      },
    ],
    check: {
      q: 'Your hybrid search gets every paraphrased question right but keeps missing exact product codes like <code>XR-220</code>. Which way should you move α?',
      options: [
        'Raise α towards 1, to trust meaning even more',
        'Lower α, to give the keyword (BM25) score more weight',
        'Leave α alone and add more documents to the index',
      ],
      answer: 1,
      why: 'Exact codes are BM25’s strength, and BM25’s weight is 1 − α. Lower α a little, then check that the paraphrases still lead.',
    },
  },

  'rag-ghosts': {
    steps: [
      {
        title: 'Grounded answers: one claim, one source',
        text: `<p>A RAG answer is <b>grounded</b> when everything it says comes from the retrieved sources. To check that, split the answer into <b>claims</b>: short statements that are each true or false on their own.</p>
          <p>Then, for each claim, find the source passage that says it and attach a <b>citation</b> such as [2]. Citations make an answer checkable in seconds, and asking for them keeps the model close to its sources.</p>`,
        example: '<p>Question: “Can I use the Garam Box at my office desk?” (a made-up heated lunch box). The answer “It heats lunch to 65 °C, and a USB-C power bank can run it” holds <b>two</b> claims, backed by sources [1] and [2].</p>',
        terms: [
          ['Claim', 'One checkable statement, e.g. “It heats lunch to 65 °C.”'],
          ['Citation', 'A pointer such as [1] to the source passage that supports a claim.'],
        ],
        scene: {
          nodes: [
            { id: 'ans', label: 'Answer', sub: '“Yes! It heats…”', icon: '💬', color: 'gold', at: [-5.6, 0], w: 2.6 },
            { id: 'c1', label: '“Heats lunch to 65 °C”', color: 'white', at: [-1.3, 2.2], w: 4.2, hidden: true },
            { id: 'c2', label: '“Runs on a power bank”', color: 'white', at: [-1.3, 0], w: 4.2, hidden: true },
            { id: 'c3', label: '“Tray: dishwasher safe”', color: 'white', at: [-1.3, -2.2], w: 4.2, hidden: true },
            { id: 's1', label: 'Source [1]', sub: '65 °C in 20 minutes', color: 'teal', at: [4.3, 2.2], w: 4.4 },
            { id: 's2', label: 'Source [2]', sub: 'wall socket or USB-C power bank', color: 'teal', at: [4.3, 0], w: 4.4 },
            { id: 's3', label: 'Source [3]', sub: 'the steel tray is dishwasher safe', color: 'teal', at: [4.3, -2.2], w: 4.4 },
          ],
          flow: [
            { pulse: 'ans', say: 'The model answered from three retrieved sources. Is every word backed?' },
            { show: ['c1', 'c2', 'c3'], say: 'Split the answer into <b>claims</b>: short statements you can check one by one.' },
            { from: 'c1', to: 's1', token: '🔍', say: '“Heats lunch to 65 °C”: source [1] says exactly that.' },
            { mark: 'c1', ok: true },
            { from: 'c2', to: 's2', token: '🔍', say: 'Running on a power bank: source [2] says so.' },
            { mark: 'c2', ok: true },
            { from: 'c3', to: 's3', token: '🔍', say: 'The tray in the dishwasher: source [3].' },
            { mark: 'c3', ok: true },
            { set: 'ans', sub: 'cited [1] [2] [3]', say: 'Each claim now carries its citation, so anyone can check it in seconds.' },
          ],
        },
      },
      {
        title: 'Ghosts: plausible claims with no source',
        text: `<p>A <b>hallucination</b> is a claim that no source supports. The dangerous ones sound <b>plausible</b>: a 2-year warranty is just what a lunch box might have, so nobody questions it. If no source says it, the model made it up, even if it happens to be true.</p>
          <p>Watch for <b>partial support</b> too. “The steel tray is dishwasher safe” does not back “the whole box is dishwasher safe”. A claim counts only when a source says <b>all</b> of it. Check numbers, names and sweeping words like “all”, “always” and “never” closely.</p>`,
        terms: [
          ['Hallucination', 'A claim that no retrieved source supports, however plausible it sounds.'],
          ['Partial support', 'A source backs part of a claim but not all of it. It counts as unsupported.'],
        ],
        scene: {
          nodes: [
            { id: 'g1', label: '“2-year warranty”', sub: 'claim 4', color: 'white', at: [-3.8, 1.5], w: 4.4 },
            { id: 'g2', label: '“Whole box: dishwasher safe”', sub: 'claim 5', color: 'white', at: [-3.8, -1.3], w: 4.8 },
            { id: 's1', label: 'Source [1]', sub: '65 °C in 20 minutes', color: 'teal', at: [3.6, 3], w: 4.6 },
            { id: 's2', label: 'Source [2]', sub: 'wall socket or USB-C power bank', color: 'teal', at: [3.6, 1.2], w: 4.6 },
            { id: 's3', label: 'Source [3]', sub: 'tray only; wipe the base by hand', color: 'teal', at: [3.6, -0.6], w: 4.6 },
            { id: 'trap', label: '👻 Ghost trap', sub: 'no source says this', color: 'ink', at: [3.6, -2.6], w: 4.6 },
          ],
          flow: [
            { pulse: 'g1', say: '“It comes with a 2-year warranty.” Sounds just like a lunch box, doesn’t it?' },
            { from: 'g1', to: 's1', token: '🔍', say: 'Check the sources: [1] is about heating…' },
            { from: 'g1', to: 's2', token: '🔍', say: '…[2] about power, [3] about cleaning. None mentions a warranty.' },
            { from: 'g1', to: 'trap', token: '👻', say: 'Plausible but unsupported: a <b>hallucination</b>. Into the trap.' },
            { mark: 'g1', ok: false },
            { from: 'g2', to: 's3', token: '🔍', say: '“The whole box is dishwasher safe.” Source [3] says only the <b>tray</b> is.' },
            { from: 'g2', to: 'trap', token: '👻', say: '<b>Partial support</b> is not support: the heater base must be wiped by hand.' },
            { mark: 'g2', ok: false },
          ],
        },
      },
      {
        title: 'Faithfulness: count the supported claims',
        text: `<p>To put a number on groundedness, use <b>faithfulness</b>:</p>
          <p><code>faithfulness = supported claims ÷ all claims</code></p>
          <p>It runs from 0 (nothing backed) to 1 (every claim backed). The Garam Box answer had 5 claims: 3 supported, 1 invented and 1 only half supported. Partial support counts as unsupported, so its faithfulness is 3 ÷ 5 = <b>0.6</b>.</p>
          <p>Faithfulness checks the answer <b>against its sources</b>, not against the world. A wrong source quoted faithfully still scores 1, so measure retrieval separately.</p>`,
        scene: {
          plot: {
            x: [0, 4], y: [0, 1.2], w: 8, h: 5, grid: 0,
            xTicks: [[1, 'first answer'], [2, 'fixed'], [3, 'careless']], yTicks: [0, 0.5, 1], yLabel: 'faithfulness',
            items: [
              { id: 'v1', bar: [1, 0.6], color: 'orange', label: '3 ÷ 5 = 0.6', hidden: true },
              { id: 'v2', bar: [2, 1], color: 'green', label: '3 ÷ 3 = 1', hidden: true },
              { id: 'v3', bar: [3, 0.25], color: 'red', label: '1 ÷ 4 = 0.25', hidden: true },
              { id: 'goal', curve: () => 0.9, color: 'gold', label: 'target 0.9', off: [-0.9, 0], hidden: true },
            ],
          },
          flow: [
            { show: 'v1', say: 'Our first answer: 5 claims, 3 supported. Faithfulness = 3 ÷ 5 = <b>0.6</b>.' },
            { pulse: 'v1', say: 'The warranty ghost and the half-true dishwasher claim both count as unsupported.' },
            { show: 'v2', say: 'Fix it by dropping both: 3 claims, all supported. Faithfulness 1.' },
            { show: 'v3', say: 'A careless answer with 1 supported claim out of 4 scores 0.25.' },
            { show: 'goal', say: 'Set a target, say 0.9, and track the average across many test questions.' },
            { mark: 'v3', ok: false },
            { mark: 'v2', ok: true, say: 'A falling score after a change warns you that hallucinations are creeping in.' },
          ],
        },
      },
      {
        title: 'LLM-as-judge: check claims at scale',
        text: `<p>Checking claims by hand works for one answer, not ten thousand. So teams use an <b>LLM-as-judge</b>: a separate model call that gets the retrieved sources and <b>one</b> claim, and must reply only <b>yes</b> or <b>no</b>: do the sources fully support it?</p>
          <p>One claim per call keeps each verdict simple, and the word “fully” makes partial support fail. Faithfulness is then the share of yes verdicts.</p>
          <p>A judge is a model too, so it can be wrong. Before trusting its numbers, compare a sample of its verdicts with a human’s.</p>`,
        code: 'def faithfulness(claims, sources, judge):\n    yes = 0\n    for claim in claims:\n        verdict = judge(\n            f"Sources:\\n{sources}\\n\\nClaim: {claim}\\n"\n            "Do the sources fully support it? yes/no")\n        yes += verdict.strip().lower().startswith("yes")\n    return yes / len(claims)',
        scene: {
          nodes: [
            { id: 'cl', label: 'Claim', sub: '“2-year warranty”', icon: '📝', color: 'white', at: [-5.2, 1.5], w: 2.8 },
            { id: 'src', label: 'Sources', sub: '[1] [2] [3]', icon: '📚', color: 'teal', at: [-5.2, -1.6], w: 2.8 },
            { id: 'judge', label: 'LLM judge', sub: '“fully supported?”', icon: '⚖️', color: 'gold', at: [-1.3, 0], w: 3 },
            { id: 'yes', label: 'yes', sub: '0 claims', color: 'green', at: [2.3, 1.5], w: 2.2 },
            { id: 'no', label: 'no', sub: '0 claims', color: 'red', at: [2.3, -1.5], w: 2.2 },
            { id: 'score', label: 'Faithfulness', sub: '?', icon: '📊', color: 'teal', at: [5.6, 0], w: 2.8 },
          ],
          links: [{ from: 'cl', to: 'judge' }, { from: 'src', to: 'judge' }, { from: 'judge', to: 'yes' }, { from: 'judge', to: 'no' }],
          flow: [
            { from: 'cl', to: 'judge', token: '📝', say: 'The judge model gets <b>one</b> claim at a time…' },
            { from: 'src', to: 'judge', token: '📚', say: '…plus the retrieved sources. It must answer just yes or no.' },
            { from: 'judge', to: 'no', token: '✘', color: 'red', say: 'No source mentions a warranty, so the verdict is <b>no</b>.' },
            { set: 'no', sub: '1 claim' },
            { set: 'yes', sub: '3 claims', say: 'It checks all five claims the same way: three yes…' },
            { set: 'no', sub: '2 claims', say: '…and two no. “Fully” makes the half-supported claim fail.' },
            { from: 'yes', to: 'score', token: '3 ÷ 5', say: 'Faithfulness is the share of yes verdicts: 3 ÷ 5 = 0.6.' },
            { set: 'score', sub: '0.6' },
            { pulse: 'judge', say: 'A judge is a model too: spot-check a sample of its verdicts by hand.' },
          ],
        },
      },
    ],
    check: {
      q: 'Sources: “The museum opens at 10 am. Entry is ₹50 for adults.” Answer: “The museum opens at 10 am [1]. Entry is ₹50 for everyone [1]. It is closed on Mondays.” What is the answer’s faithfulness?',
      options: ['1 ÷ 3 ≈ 0.33', '2 ÷ 3 ≈ 0.67', '3 ÷ 3 = 1'],
      answer: 0,
      why: 'Only the opening time is fully supported. “For everyone” goes beyond “for adults” despite its citation, and no source mentions Mondays: 1 of 3 claims.',
    },
  },
};
