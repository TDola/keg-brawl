// Headless E2E check for Task 13 wire flows: export:request (anyone) / import:submit (host only).
// Starts nothing itself — expects the server already running on PORT (default 3000).
import { io } from 'socket.io-client';

const URL = process.env.TARGET ?? 'http://localhost:3000';
const KEY = 'e2e-task13';
const socket = io(URL, { timeout: 5000 });

function emit(event, payload) {
  return new Promise(resolve => {
    socket.timeout(5000).emit(event, payload, (err, res) => resolve(err ? { err: String(err) } : res));
  });
}

let snapshots = [];
socket.on('state:snapshot', s => snapshots.push(s));
socket.on('connect_error', e => {
  console.error('CONNECT_ERROR', e.message); process.exit(1);
});

await new Promise((resolve, reject) => {
  socket.on('connect', resolve);
  setTimeout(() => reject(new Error('connect timeout')), 8000);
});

const results = [];
function check(name, cond) {
  results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) {
    process.exitCode = 1;
  }
}
const wait = (ms = 200) => new Promise(r => setTimeout(r, ms));

// 1. Become host (first joiner with a key)
const join = await emit('host:join', { key: KEY });
check('host:join grants host', join?.ok === true && join?.role === 'host');
await wait();

// 2. Build up some state: character + move + keg + turn + dice roll
const add = await emit('player:add', { label: 'E2E13', image: 'data:image/png;base64,AAA', cell: 'C2', team: 'red' });
check('player:add ok', add?.ok === true);
await wait();
const charId = snapshots.at(-1).characters[0].id;
const move = await emit('character:move', { id: charId, cell: 'D2' });
check('character:move ok', move?.ok === true);
await wait();
const kegMove = await emit('keg:move', { cell: 'F2' });
check('keg:move ok', kegMove?.ok === true);
await wait();
const turn = await emit('turn:set', { team: 'blue' });
check('turn:set ok', turn?.ok === true);
await wait();
const roll = await emit('dice:roll', {});
check('dice:roll ok', roll?.ok === true);
await wait();
const stateBeforeExport = snapshots.at(-1);

// 3. Export as host → valid base64 JSON with characters/keg/currentTurn/log, and NOT the session key
const exportHost = await emit('export:request', {});
check('export:request ok (host)', exportHost?.ok === true && typeof exportHost?.data === 'string');
let decoded = null;
try {
  decoded = JSON.parse(Buffer.from(exportHost.data, 'base64').toString('utf8'));
} catch {
  // leave null — the check below reports the failure
}
check('export decodes to valid JSON', decoded !== null && typeof decoded === 'object');
check('export contains characters', Array.isArray(decoded?.characters) && decoded.characters.length === 1);
check('export contains keg position', decoded?.keg?.cell === 'F2');
check('export contains currentTurn', decoded?.currentTurn === 'blue');
check('export contains bounded log', Array.isArray(decoded?.log) && decoded.log.length >= 2);
check('export does NOT contain session key', !JSON.stringify(decoded).includes(KEY));

// 4. Guest can also export (anyone may copy the string)
const guest = io(URL, { timeout: 5000 });
await new Promise((resolve, reject) => {
  guest.on('connect', resolve);
  setTimeout(() => reject(new Error('guest connect timeout')), 8000);
});
const guestJoin = await new Promise(resolve => guest.timeout(5000).emit('host:join', {}, (err, res) => resolve(err ? { err: String(err) } : res)));
check('guest join → guest role', guestJoin?.ok === true && guestJoin?.role === 'guest');
const exportGuest = await new Promise(resolve => guest.timeout(5000).emit('export:request', {}, (err, res) => resolve(err ? { err: String(err) } : res)));
check('export:request ok (guest — anyone can export)', exportGuest?.ok === true && typeof exportGuest?.data === 'string');
let guestDecoded = null;
try {
  guestDecoded = JSON.parse(Buffer.from(exportGuest.data, 'base64').toString('utf8'));
} catch {
  // leave null — the check below reports the failure
}
check('guest export matches host export', JSON.stringify(guestDecoded) === JSON.stringify(decoded));

// 5. Guest CANNOT import (host only) — and state must stay unchanged
const guestImport = await new Promise(resolve => guest.timeout(5000).emit('import:submit', { data: exportHost.data }, (err, res) => resolve(err ? { err: String(err) } : res)));
check('guest import:submit rejected', guestImport?.ok === false);
await wait();
check('state unchanged after rejected guest import', JSON.stringify(snapshots.at(-1)) === JSON.stringify(stateBeforeExport));

// 6. Host imports a valid string → atomic replace; board/turn/log identical
//    First wipe via session:reset, then import the export back — state must be restored exactly.
const reset = await emit('session:reset', {});
check('session:reset ok', reset?.ok === true);
await wait();
check('reset wipes characters', snapshots.at(-1).characters.length === 0);
const importOk = await emit('import:submit', { data: exportHost.data });
check('host import:submit ok', importOk?.ok === true);
await wait();
const afterImport = snapshots.at(-1);
check('import restores characters', JSON.stringify(afterImport.characters) === JSON.stringify(stateBeforeExport.characters));
check('import restores keg', afterImport.keg.cell === stateBeforeExport.keg.cell);
check('import restores currentTurn', afterImport.currentTurn === stateBeforeExport.currentTurn);
check('import restores log', JSON.stringify(afterImport.log) === JSON.stringify(stateBeforeExport.log));

// 7. Host imports garbage → rejected with a clear error; state unchanged
const badImport = await emit('import:submit', { data: 'not-valid-base64!!!' });
check('host import:submit garbage rejected', badImport?.ok === false && typeof badImport?.error === 'string');
await wait();
check('state unchanged after failed import', JSON.stringify(snapshots.at(-1)) === JSON.stringify(afterImport));

// 8. Round trip: export again after import → identical string
const exportAgain = await emit('export:request', {});
check('re-export after import identical', exportAgain?.data === exportHost?.data);

guest.disconnect();
socket.disconnect();
console.log(results.join('\n'));
const fails = results.filter(r => r.startsWith('FAIL')).length;
console.log(fails === 0 ? 'E2E: ALL PASS' : `E2E: ${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
