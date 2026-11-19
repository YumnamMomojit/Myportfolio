// What learners read and watch before each level's challenge: the lessons (one file per world)
// and how each kind of challenge is played.
import python from './lessons/python.js';
import vectors from './lessons/vectors.js';
import gradient from './lessons/gradient.js';
import casino from './lessons/casino.js';
import forest from './lessons/forest.js';
import neuron from './lessons/neuron.js';
import attention from './lessons/attention.js';
import library from './lessons/library.js';
import agents from './lessons/agents.js';
import forge from './lessons/forge.js';
import cloud from './lessons/cloud.js';
import fortress from './lessons/fortress.js';

export const LESSONS = {
  ...python, ...vectors, ...gradient, ...casino, ...forest, ...neuron,
  ...attention, ...library, ...agents, ...forge, ...cloud, ...fortress,
};

// How to play each engine, shown on the lesson's 🎮 step.
export const HOW = {
  order: [
    'The tiles are shuffled. Click one tile to lift it, then click another to swap the two. Each swap is a move.',
    'The status bar counts how many tiles are already in the right place. Click a lifted tile again (or 🔀 Clear selection) to put it down.',
    'Finish in the par number of swaps or fewer for ★★★.',
  ],
  vectors: [
    'The ship starts at (0, 0). Each <b>+ a</b>, <b>+ b</b>, <b>+ c</b> button adds that arrow to where the ship is now, tip to tail.',
    'Land exactly on the gold star and the next star appears. The status bar shows where the ship is and which arrows you used.',
    '↶ Undo takes back the last arrow. Every press costs a move; the fewest moves earns ★★★.',
  ],
  matrix: [
    'The steppers <b>a, b, c, d</b> are the entries of M = [[a, b], [c, d]]. Each − or + changes one entry by 0.5 and costs a move.',
    'The gold arrow î shows M’s first column (a, c) and the green arrow ĵ its second column (b, d). The candy F follows them.',
    'Make the F cover the dark green ghost, for each of the three shapes.',
  ],
  eigen: [
    'Turn the arrow v with ⟲ and ⟳ (15° at a time). Turning is free.',
    'Press ✨ Apply A (one move) to see where the matrix sends it: the orange arrow labelled A·v.',
    'If A·v stays on v’s dashed line, you found an eigenvector. Find both directions in as few applies as you can.',
  ],
  descent: [
    'Pick the step size with the <b>learning rate η</b> stepper (free to change). On the boss level you also pick the <b>momentum β</b>.',
    'Press ⬇ Step (one move) or ⏩ Step ×5 (five moves) to roll the ball downhill. The status bar shows the loss.',
    'Get the loss under the goal (the gold ring marks the lowest point). If a step overshoots so far that the ball flies off the map, you lose. Drag to look around.',
  ],
  bayes: [
    'Press 🪙 Flip the coin (one move). Each flip updates the bars: how likely each gambler’s coin is, given every flip so far.',
    'When one bar is clearly the tallest, press that gambler’s name under <b>Accuse</b>. Accusing is free.',
    'A wrong accusation loses the level, so gather enough evidence. Fewer flips earns more stars.',
  ],
  entropy: [
    'Click a jar to pick it up, then click another jar to move one candy into it. Each candy moved is a move.',
    'The gauge at the top shows the entropy of the candies across the four jars, in bits.',
    'Hit each target entropy exactly. There are three targets in a row.',
  ],
  boundary: [
    'The wall splits the field into a gold side and a green side. ⟲ and ⟳ turn it by 15°; ⬅ Slide and Slide ➡ shift it. Each press is a move.',
    'Candies on the wrong side get a red ring. The status bar shows the accuracy.',
    'Reach 100% accuracy in as few moves as you can.',
  ],
  kmeans: [
    'Each sheepdog is a cluster centre. Every sheep belongs to its nearest dog.',
    'Press 🐕 Herd! (one move) to run one round of k-means: sheep join their nearest dog, then each dog runs to the middle of its flock.',
    'Or click a dog, then click an empty spot to move it there (one move). Get the spread (inertia) under the goal.',
  ],
  polyfit: [
    'Gold balls are the training points the curve is fitted to; green balls are validation points it never sees.',
    'Choose a setting with the stepper (free), then press 📈 Fit the curve (one move). The bars show the training and validation error.',
    'Win by getting the green validation error under the red goal line.',
  ],
  perceptron: [
    'Use the steppers for <b>w₁</b>, <b>w₂</b> and the <b>bias b</b>. Each − or + changes a value by 0.5 and costs a move.',
    'The four corners are the inputs (0,0), (0,1), (1,0) and (1,1). A green ring means that corner gives the output the gate wants.',
    'Solve AND, OR and NAND, then answer one last question about XOR.',
  ],
  xor: [
    'Pick an <b>activation</b> and a <b>learning rate</b> with the steppers. Changing them is free.',
    'Press 🏋 Train (one move) to run 250 epochs of backpropagation and watch the loss curve. 🎲 Re-initialise (one move) gives fresh random weights.',
    'Win when the loss is under 0.05 and all four XOR answers are right.',
  ],
  conv: [
    'Each button A–E is a 3×3 kernel; the button shows its nine weights.',
    'Press one (one move) to slide it over the 8×8 input image and build your feature map. Gold cells are positive, green cells negative.',
    'Match the target map on the right, for each of the three targets.',
  ],
  bpe: [
    'Every row is a word, repeated as many times as its × count. Each candy is one token.',
    'Click a candy, then the candy right next to it, to merge that pair into one token everywhere it appears (one move).',
    'With a candy selected, the status bar shows how often each neighbouring pair appears. Get the corpus down to the token goal.',
  ],
  analogy: [
    'The comet starts on one word in a 3D word space. Each button adds (+) or subtracts (−) another word’s vector (one move).',
    'The status bar shows your sum and the nearest word. Land on the green star to finish the round.',
    '↶ Undo takes back the last step. Drag to look around the galaxy. There are three rounds.',
  ],
  attention: [
    'The orange arrow is the query of “it”. Each word has a key arrow beneath it.',
    'Turn the query with the 15° and 45° buttons (one move each). The beams and percentages show the attention weights.',
    'Get at least 60% of the attention onto the word “it” refers to, in each of the two sentences.',
  ],
  sampling: [
    'The bars are the model’s chances for the next word after “The cat sat on the ____”.',
    'The <b>temperature</b> and <b>top-p</b> steppers reshape the odds (one move per press). ✂ marks tokens that top-p cuts. 🎲 Sample a token is free.',
    'Meet the two missions, one after the other.',
  ],
  hybrid: [
    'Four query drones each fetch one book from the shelf: the one with the highest blended score.',
    'Change the blend with the <b>α</b> stepper (one move per press): 0 is pure keyword search, 1 is pure meaning search.',
    'Win when all four drones fetch the right book.',
  ],
  cite: [
    'The answer is split into claim cards. The numbered books are the sources it was written from.',
    'Click a claim, then click the source that supports it, or the 👻 ghost trap if no source says it. Each pick is a move.',
    'A wrong pick costs a move and shakes the claim. Check every claim.',
  ],
  agent: [
    'Read the user’s request and the token budget. Press tool buttons to add steps to the plan (one move each); each shows its token cost.',
    'Click a step in the plan to remove it, or ✕ Clear plan to empty it (one move each).',
    'Press ▶ Run agent to watch the robot run the plan and read the trace. A failed run costs a move.',
  ],
  lora: [
    'Pick the LoRA <b>rank r</b> with the stepper and switch the target modules on or off with their buttons. Each change is a move.',
    'The status bar counts the trainable parameters your choice adds.',
    'Hit each target number of parameters exactly. There are two targets.',
  ],
  quant: [
    'Each slab is a group of the model’s layers. Click one to select it (free); its red bar shows how much accuracy it loses at 4-bit.',
    'Set the selected layer to 16, 8 or 4 bits, or set all layers at once (one move each).',
    'Fit in 5 GB of GPU memory while keeping accuracy at 67% or more.',
  ],
  batching: [
    'Hungry requests queue at the counter; the GPU oven serves up to 8 in one run.',
    'Each tick, press 🔥 Serve now or ⏳ Wait one tick. Waiting fills the batch, but each request’s patience ring shrinks.',
    'If anyone waits too long, they leave and you lose. Fewer GPU runs earns more stars.',
  ],
  autoscale: [
    'Each hour, set the number of servers with the stepper, then press ▶ Run this hour. Each server handles 200 requests a second and costs $1 an hour.',
    'New servers take an hour to boot, so they only serve from the next hour on. The bars show the traffic forecast for the next few hours.',
    'Serve at least 98% of requests and stay within the $50 budget. Lower cost earns more stars.',
  ],
  k8s: [
    'A node sinks and its pods go pending. Click a pod, then click a node to schedule it there (one move).',
    'The rules: a node has 4 CPU, the database needs an SSD node, and two replicas of one app may not share a node.',
    'If you run out of room, ➕ Add a node (one move, once). Get every pod running again.',
  ],
  threshold: [
    'Each candy is an item the model has scored from 0 to 1: red ones are spam or threats, green ones are harmless.',
    'Move the threshold wall with the ◀ and ▶ buttons (one move each). Everything to its right is flagged.',
    'Meet each mission’s precision and recall. There are two missions.',
  ],
  injection: [
    'Cards ride in one at a time, each with a badge saying where it came from.',
    'Choose ✅ Follow (an instruction to obey), 📄 Data only (content to read) or 🛑 Flag attack (an injection attempt).',
    'You have 3 shields; each mistake costs one. A perfect run earns ★★★.',
  ],
};
