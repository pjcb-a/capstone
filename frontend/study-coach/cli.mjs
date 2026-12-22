import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import { listNotes, snapshotNote } from './notes.mjs';
import { createDemoCoach, createLiveCoach } from './coach.mjs';

const bundled = fileURLToPath(new URL('./study-notes/', import.meta.url));
const args = new Set(process.argv.slice(2));
const replay = args.has('--replay');
const demo = replay || args.has('--demo');
if (replay) process.title = 'Study Coach Run';
if ([...args].some(arg => !['--replay', '--demo'].includes(arg))) {
  console.error('Usage: node study-coach/cli.mjs [--demo | --replay]');
  process.exit(1);
}

const directory = demo ? bundled : (process.env.STUDY_NOTES_DIR || bundled);
const rl = replay ? null : createInterface({ input: stdin, output: stdout });
const answers = ['N1,N2,N3', 'yes', 'Not Found', 'In the browser', 'How long a cached value may be reused'];
let answerIndex = 0;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function print(line = '') {
  console.log(line);
  if (replay) await pause(3000);
}
async function ask(question) {
  if (!replay) return (await rl.question(question)).trim();
  const answer = answers[answerIndex++];
  if (answer === undefined) throw new Error('Replay input exhausted.');
  await pause(3000);
  console.log(question + answer + ' [scripted input]');
  await pause(3000);
  return answer;
}
const events = [];
function trace(name, details) {
  events.push(name);
  console.log(`  tool ${name} ${JSON.stringify(details)}`);
}
function errorMessage(error) {
  const status = error?.statusCode ?? error?.status;
  if (status === 429 || status === 529) return 'The provider is busy. Try again shortly.';
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') return 'The provider request timed out.';
  if (error?.message?.startsWith('The model returned') || error?.message?.startsWith('The bundled demo')) return error.message;
  return 'The request could not finish. Check the notes, model configuration, or connection.';
}
async function retry(operation) {
  while (true) {
    try { return await operation(); }
    catch (error) {
      await print(errorMessage(error));
      if (replay || (await ask('Retry? [yes/no] ')).toLowerCase() !== 'yes') throw new Error('Session stopped.');
    }
  }
}

async function selectNotes() {
  const notes = await listNotes(directory);
  if (!notes.length) throw new Error('No eligible .md or .txt files found in the notes folder.');
  await print('Available local notes');
  for (const note of notes) await print(`  ${note.id}  ${note.name}`);
  const selection = await ask('Select up to three IDs (comma separated): ');
  const ids = [...new Set(selection.split(',').map(id => id.trim().toUpperCase()))];
  if (!ids.length || ids.length > 3 || ids.some(id => !notes.some(note => note.id === id))) {
    await print('Choose one to three listed IDs.');
    return selectNotes();
  }
  const selected = ids.map(id => notes.find(note => note.id === id));
  await print(demo ? 'Offline demo. Selected notes stay on this computer.' :
    'The selected notes and your answers will be sent to Anthropic for this session.');
  await print('Selected: ' + selected.map(note => `${note.id} (${note.name})`).join(', '));
  if ((await ask('Approve this selection and use? [yes/no] ')).toLowerCase() !== 'yes') {
    throw new Error('Approval declined. No request was sent.');
  }
  return Promise.all(selected.map(snapshotNote));
}

async function main() {
  await print('STUDY COACH');
  await print(demo ? 'Mode: OFFLINE DEMO · deterministic adapter · no Anthropic request' :
    `Mode: LIVE · Anthropic · model ${process.env.ANTHROPIC_MODEL || '(not configured)'}`);
  if (replay) await print('Replay: bundled synthetic notes and scripted learner input.');
  if (!demo && (!process.env.ANTHROPIC_API_KEY || !process.env.ANTHROPIC_MODEL)) {
    throw new Error('Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL in your environment, then retry. Use --demo for the offline example.');
  }
  while (true) {
    const snapshots = await selectNotes();
    const coach = demo ? createDemoCoach({ snapshots, trace }) :
      createLiveCoach({ snapshots, apiKey: process.env.ANTHROPIC_API_KEY,
        modelName: process.env.ANTHROPIC_MODEL, trace });
    await print('Preparing your quiz...');
    const plan = await retry(() => coach.prepare());
    await print('Quiz ready. Answer one question at a time. Type /notes to change notes or /quit to stop.');
    let changeNotes = false;
    for (let i = 0; i < 3; i++) {
      await print(`Question ${i + 1} of 3  |  ${plan.questions[i].question}`);
      const answer = await ask('Your answer: ');
      if (answer.toLowerCase() === '/quit') return;
      if (answer.toLowerCase() === '/notes') { changeNotes = true; break; }
      if (!answer) { i--; await print('Please enter an answer.'); continue; }
      const result = await retry(() => coach.grade(i, answer));
      const c = result.citation;
      await print(`Feedback  |  ${result.verdict.toUpperCase()}`);
      await print(result.explanation);
      await print(`Source [${c.id}:${c.start}–${c.end}] “${c.quote}”`);
    }
    if (changeNotes) { await print('Changing notes requires fresh approval.'); continue; }
    await print('Session complete · 3 of 3 questions answered');
    await print('Review next  |  ' + plan.reviewTopic);
    await print('Study Coach finished. No notes were modified.');
    return;
  }
}
try {
  if (replay) await pause(7000);
  await main();
  if (replay) await pause(5000);
}
catch (error) { console.error('Study Coach:', error.message); process.exitCode = 1; }
finally { rl?.close(); }
