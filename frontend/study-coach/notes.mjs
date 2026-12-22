import { constants } from 'node:fs';
import { lstat, open, readdir, realpath } from 'node:fs/promises';
import path from 'node:path';

const MAX_CHARACTERS = 20_000;
const MAX_BYTES = MAX_CHARACTERS * 4 + 3;

// Only direct, regular files in the chosen directory are eligible.
export async function listNotes(directory) {
  const rootStat = await lstat(directory);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) throw new Error('Notes folder must be a real directory.');
  const root = await realpath(directory);
  const entries = (await readdir(root, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /\.(md|txt)$/i.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
  return entries.map((entry, index) => ({ id: `N${index + 1}`, name: entry.name, root }));
}

export async function snapshotNote(note) {
  const file = path.join(note.root, note.name);
  if (path.dirname(file) !== note.root) throw new Error('File is outside the notes folder.');
  const before = await lstat(file);
  if (!before.isFile() || before.isSymbolicLink() || await realpath(file) !== file) {
    throw new Error('Only regular files inside the notes folder are allowed.');
  }
  if (before.size > MAX_BYTES) throw new Error(`${note.id} exceeds the 20,000 character limit.`);
  const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.dev !== before.dev || stat.ino !== before.ino) throw new Error('The note changed while opening.');
    const buffer = Buffer.alloc(MAX_BYTES + 1);
    let size = 0;
    while (size < buffer.length) {
      const { bytesRead } = await handle.read(buffer, size, buffer.length - size, null);
      if (!bytesRead) break;
      size += bytesRead;
    }
    if (size > MAX_BYTES) throw new Error(`${note.id} exceeds the 20,000 character limit.`);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size));
    if (text.length > MAX_CHARACTERS || !text.trim()) throw new Error(`${note.id} is empty or exceeds 20,000 characters.`);
    return Object.freeze({ id: note.id, name: note.name, lines: Object.freeze(text.split(/\r?\n/)) });
  } finally {
    await handle.close();
  }
}

export function createNoteTools(snapshots, trace = () => {}) {
  const approved = new Map(snapshots.map(note => [note.id, note]));
  const readIds = new Set();
  let reads = 0;
  return {
    readIds,
    list_notes() {
      trace('list_notes', { count: approved.size });
      return [...approved.values()].map(({ id, name }) => ({ id, name }));
    },
    read_note(id) {
      if (!approved.has(id)) {
        trace('read_note denied', { id });
        throw new Error('Note ID is not approved. Select an eligible note first.');
      }
      if (reads >= 3) throw new Error('The three-read limit for this turn was reached.');
      reads++;
      readIds.add(id);
      const note = approved.get(id);
      trace('read_note', { id, lines: note.lines.length });
      return { id, name: note.name, lines: note.lines.map((text, i) => ({ line: i + 1, text })) };
    },
  };
}

export function verifyCitation(citation, snapshots, readIds) {
  const note = snapshots.find(item => item.id === citation.id);
  if (!note || !readIds.has(citation.id) || !Number.isInteger(citation.start) ||
      !Number.isInteger(citation.end) || citation.start < 1 || citation.end < citation.start ||
      citation.end > note.lines.length) return false;
  const excerpt = note.lines.slice(citation.start - 1, citation.end).join('\n');
  return Boolean(citation.quote.trim()) && excerpt.includes(citation.quote);
}
