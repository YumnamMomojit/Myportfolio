// What learners read and watch before each chapter's challenge: the lessons (one file per part)
// and how each kind of challenge is played.
import part1 from './lessons/part1.js';
import part2 from './lessons/part2.js';
import part3 from './lessons/part3.js';
import part4 from './lessons/part4.js';
import part5 from './lessons/part5.js';
import part6 from './lessons/part6.js';
import part7 from './lessons/part7.js';
import part8 from './lessons/part8.js';
import part9 from './lessons/part9.js';
import part10 from './lessons/part10.js';

export const LESSONS = { ...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...part8, ...part9, ...part10 };

// How to play each engine, shown on the lesson's 🎮 step.
export const HOW = {
  sort: [
    'A card rides in on the belt. Read it, then press the bin it belongs to in the dock at the bottom.',
    'Each card explains itself as it lands, so you learn from every answer, right or wrong.',
    'You have 🛡🛡🛡 shields: a wrong bin costs one. A perfect run earns ★★★.',
  ],
  choose: [
    'You walk a path of stepping stones. Each stone describes a situation.',
    'Pick what the agent should do from the buttons in the dock. Every choice explains why.',
    'A wrong turn costs one of your 3 shields. A perfect path earns ★★★.',
  ],
  slots: [
    'The spec appears line by line in the 3D scene. Click a line to select it.',
    'Pick the best option for that line in the dock. Changing a line costs a move.',
    'Press ✔ Check to see which lines are still wrong. Fix them all, using as few moves as you can.',
  ],
  order: [
    'The tiles are shuffled. Click one tile, then another, to swap them.',
    'The counter shows how many tiles are already in the right place.',
    'Finish within the par number of swaps for ★★★.',
  ],
  trace: [
    'You see an agent’s trace as a waterfall: one row per step (a span). Longer bars took longer.',
    'Read the question at the top, then click the row where things went wrong.',
    'Each round explains the answer. Fewer wrong clicks means more stars.',
  ],
  toolrun: [
    'Read the user’s request and the token budget at the top.',
    'Build a plan: press tool buttons in the order the agent should call them. Each shows its token cost.',
    'Press ▶ Run agent to watch the run and read the trace. ✕ Clear plan starts over; a failed run costs moves.',
  ],
  wiring: [
    'Every AI app must be able to reach every tool.',
    'Click an app, then a tool, to build a custom connector for that pair. Or add MCP parts from the dock, which any app or tool can share.',
    'Connect every pair with as few pieces (moves) as possible.',
  ],
  plan: [
    'The tasks form a plan; arrows show what each task needs first. White tasks are ready, grey ones are waiting.',
    'Click a ready task to run it. Run only what the 🎯 goal needs.',
    'If a step fails, find another way round. Every click is a move.',
  ],
  pack: [
    'Each card is a piece of information with a token cost.',
    'Click a card to move it into or out of the context.',
    'Fit under the token budget while keeping everything the agent truly needs.',
  ],
  assign: [
    'Click a task, then a worker agent, to hand it over.',
    'Press ▶ Run the job. Total time = the busiest worker + overhead for each extra worker.',
    'Beat the time target, ideally with no wasted workers.',
  ],
  vote: [
    'Three reviewer agents have flagged some of eight answers. Humans know which answers were really bad.',
    'Use the stepper to choose how many flags it takes to reject an answer.',
    'Catch the bad answers without throwing away good ones.',
  ],
  grants: [
    'The agent starts with permissions switched on. Click a permission to switch it off or on.',
    'Switch off everything its tasks don’t need, especially the dangerous ones, without breaking a task.',
    'The status bar counts dangerous permissions still on and tasks you broke.',
  ],
  judge: [
    'An LLM judge scores twelve agent answers that humans have already graded.',
    'Use the stepper to set the pass threshold, and the rubric button to fix the judge’s bias towards long answers.',
    'Make the judge agree with the humans often enough. Each change costs a move.',
  ],
  limits: [
    'Set the step, time and spending limits with the steppers, and switch on a fallback message.',
    'Press ▶ Run the test suite (one move per run).',
    'Normal tasks must finish; runaway tasks must be stopped within 120 s and $1.00, and users must get a fallback message.',
  ],
};
